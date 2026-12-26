import os
from dataclasses import dataclass, field
from pathlib import Path
from dotenv import dotenv_values

BACKEND_DIR = Path(__file__).resolve().parent.parent
REPO_ROOT_DIR = BACKEND_DIR.parent


def _load_merged_env_files() -> dict[str, str | None]:
    merged: dict[str, str | None] = {}
    root_env = REPO_ROOT_DIR / ".env"
    backend_env = BACKEND_DIR / ".env"

    if root_env.exists():
        merged.update(dotenv_values(root_env))
    if backend_env.exists():
        for key, val in dotenv_values(backend_env).items():
            if val is not None and val.strip() != "":
                merged[key] = val
            elif key not in merged:
                merged[key] = val
    return merged


def _read_setting(
    name: str,
    file_values: dict[str, str | None],
    default: str = "",
) -> str:
    if name in os.environ:
        return os.environ[name].strip()
    raw = file_values.get(name)
    if raw is not None:
        return raw.strip()
    return default


@dataclass(frozen=True)
class Settings:
    resend_api_key: str = field(repr=False)
    contact_to: str
    frontend_origin: str
    groq_api_key: str = field(repr=False)
    groq_model: str
    gemini_api_key: str = field(repr=False)
    embed_model: str
    github_token: str = field(repr=False, default="")


def get_settings() -> Settings:
    file_values = _load_merged_env_files()

    raw_origin = _read_setting(
        "FRONTEND_ORIGIN", file_values, "http://localhost:3000"
    )
    frontend_origin = raw_origin.rstrip("/") or "http://localhost:3000"

    return Settings(
        resend_api_key=_read_setting("RESEND_API_KEY", file_values),
        contact_to=_read_setting("CONTACT_TO", file_values),
        frontend_origin=frontend_origin,
        groq_api_key=_read_setting("GROQ_API_KEY", file_values),
        groq_model=_read_setting("GROQ_MODEL", file_values),
        gemini_api_key=_read_setting("GEMINI_API_KEY", file_values),
        embed_model=_read_setting("EMBED_MODEL", file_values),
        github_token=_read_setting("GITHUB_TOKEN", file_values),
    )
