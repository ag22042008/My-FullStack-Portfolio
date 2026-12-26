import asyncio
from contextlib import asynccontextmanager
from pathlib import Path
from typing import AsyncIterator

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, Field, field_validator

from app.config import get_settings
from app.email_service import send_contact_email
from app.github_knowledge import GITHUB_REFRESH_INTERVAL_SECONDS
from app.rag import ChatUnavailableError, KnowledgeChatService, ProviderError
from app.rate_limit import SlidingWindowRateLimiter

contact_rate_limiter = SlidingWindowRateLimiter(max_requests=5, window_seconds=600)
chat_rate_limiter = SlidingWindowRateLimiter(max_requests=15, window_seconds=600)


class ContactRequest(BaseModel):
    name: str = Field(..., max_length=120)
    email: EmailStr
    message: str = Field(..., max_length=4000)
    # Honeypot field: must remain empty for legitimate human submissions
    website: str = Field(default="", max_length=500)

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 2 or len(cleaned) > 100:
            raise ValueError("Name must be between 2 and 100 characters.")
        if "\r" in cleaned or "\n" in cleaned:
            raise ValueError("Invalid characters in name.")
        return cleaned

    @field_validator("email")
    @classmethod
    def validate_email_safety(cls, value: EmailStr) -> EmailStr:
        email_str = str(value).strip()
        if len(email_str) > 254 or "\r" in email_str or "\n" in email_str:
            raise ValueError("Invalid email address.")
        return value

    @field_validator("message")
    @classmethod
    def validate_message(cls, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 5:
            raise ValueError("Message must be at least 5 characters.")
        if len(cleaned) > 4000:
            raise ValueError("Message must be 4000 characters or fewer.")
        return cleaned


class ChatRequest(BaseModel):
    message: str = Field(..., max_length=500)

    @field_validator("message")
    @classmethod
    def validate_chat_message(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Question cannot be empty.")
        if len(cleaned) > 500:
            raise ValueError("Question must be 500 characters or fewer.")
        return cleaned


def get_client_ip(request: Request) -> str:
    forwarded_for = request.headers.get("x-forwarded-for")
    if forwarded_for:
        first_ip = forwarded_for.split(",")[0].strip()
        if first_ip:
            return first_ip
    if request.client and request.client.host:
        return request.client.host
    return "unknown"


def create_app(
    knowledge_dir: Path | None = None,
    refresh_interval_seconds: float = GITHUB_REFRESH_INTERVAL_SECONDS,
) -> FastAPI:
    settings = get_settings()
    chat_service = KnowledgeChatService(
        knowledge_dir=knowledge_dir,
        refresh_interval_seconds=refresh_interval_seconds,
    )

    @asynccontextmanager
    async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
        # Build ChromaDB (local knowledge + GitHub READMEs) at startup;
        # never block /health or /api/contact if it fails
        try:
            await chat_service.refresh_index(get_settings(), include_github=True)
        except Exception:
            pass
        chat_service.start_periodic_refresh(get_settings)
        try:
            yield
        finally:
            await chat_service.stop_periodic_refresh()

    application = FastAPI(
        title="Aditya Gupta Portfolio API",
        version="1.0.0",
        lifespan=lifespan,
    )
    application.state.chat_service = chat_service

    application.add_middleware(
        CORSMiddleware,
        allow_origins=[settings.frontend_origin],
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Content-Type"],
    )

    @application.get("/health")
    async def health_check() -> dict[str, str]:
        return {"status": "ok"}

    @application.post("/api/contact")
    async def submit_contact(
        payload: ContactRequest,
        request: Request,
    ) -> dict[str, str]:
        client_ip = get_client_ip(request)
        if not contact_rate_limiter.allow(client_ip):
            raise HTTPException(
                status_code=429,
                detail="Too many messages sent. Please wait a few minutes and try again.",
            )

        # Honeypot triggered -> silently accept without sending email
        if payload.website.strip():
            return {"status": "ok"}

        current_settings = get_settings()
        if not current_settings.resend_api_key or not current_settings.contact_to:
            raise HTTPException(
                status_code=503,
                detail="Email delivery is not configured yet. Please email directly instead.",
            )

        try:
            await asyncio.to_thread(
                send_contact_email,
                name=payload.name,
                visitor_email=str(payload.email),
                message=payload.message,
                resend_api_key=current_settings.resend_api_key,
                contact_to=current_settings.contact_to,
            )
        except Exception as exc:
            raise HTTPException(
                status_code=502,
                detail="Could not send your message right now. Please try again or email directly.",
            ) from exc

        return {"status": "ok"}

    @application.post("/api/chat")
    async def ask_about_aditya(
        payload: ChatRequest,
        request: Request,
    ) -> dict[str, str]:
        client_ip = get_client_ip(request)
        if not chat_rate_limiter.allow(client_ip):
            raise HTTPException(
                status_code=429,
                detail="Too many chat requests. Please wait a few minutes and try again.",
            )

        try:
            answer = await chat_service.answer(
                payload.message,
                settings=get_settings(),
            )
        except ChatUnavailableError as exc:
            raise HTTPException(
                status_code=503,
                detail=str(exc),
            ) from exc
        except ProviderError as exc:
            raise HTTPException(
                status_code=502,
                detail=str(exc),
            ) from exc
        except Exception as exc:
            raise HTTPException(
                status_code=502,
                detail="The assistant is temporarily unavailable. Please try again shortly.",
            ) from exc

        return {"answer": answer}

    return application


app = create_app()
