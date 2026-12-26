from unittest.mock import MagicMock
import pytest
from fastapi.testclient import TestClient

import resend
from app.main import contact_rate_limiter, create_app


@pytest.fixture(autouse=True)
def reset_limiter_and_env(monkeypatch: pytest.MonkeyPatch) -> None:
    contact_rate_limiter.reset()
    monkeypatch.setenv("RESEND_API_KEY", "mock-resend-unit-test-token")
    monkeypatch.setenv("CONTACT_TO", "owner@example.com")
    monkeypatch.setenv("FRONTEND_ORIGIN", "http://localhost:3000")


def test_health_endpoint() -> None:
    client = TestClient(create_app())
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_contact_valid_submission_sends_via_resend(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    mock_send = MagicMock(return_value={"id": "email_123"})
    monkeypatch.setattr(resend.Emails, "send", mock_send)

    client = TestClient(create_app())
    response = client.post(
        "/api/contact",
        json={
            "name": "Priya Sharma",
            "email": "priya@example.com",
            "message": "Hi Aditya, I would love to discuss an AI engineering role.",
            "website": "",
        },
        headers={"X-Forwarded-For": "198.51.100.10"},
    )

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
    assert mock_send.call_count == 1

    sent_params = mock_send.call_args[0][0]
    assert sent_params["from"] == "onboarding@resend.dev"
    assert sent_params["to"] == ["owner@example.com"]
    assert sent_params["reply_to"] == "priya@example.com"
    assert "Priya Sharma" in sent_params["subject"]
    assert "discuss an AI engineering role" in sent_params["text"]


@pytest.mark.parametrize(
    "bad_payload",
    [
        {"name": " ", "email": "valid@example.com", "message": "Hello from test"},
        {"name": "Valid Name", "email": "not-an-email", "message": "Hello from test"},
        {"name": "Valid Name", "email": "valid@example.com", "message": "Hi"},
    ],
)
def test_contact_validation_rejects_invalid_fields(
    monkeypatch: pytest.MonkeyPatch,
    bad_payload: dict[str, str],
) -> None:
    mock_send = MagicMock()
    monkeypatch.setattr(resend.Emails, "send", mock_send)

    client = TestClient(create_app())
    response = client.post("/api/contact", json=bad_payload)

    assert response.status_code == 422
    mock_send.assert_not_called()


def test_contact_honeypot_blocks_bot_without_sending(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    mock_send = MagicMock()
    monkeypatch.setattr(resend.Emails, "send", mock_send)

    client = TestClient(create_app())
    response = client.post(
        "/api/contact",
        json={
            "name": "Spam Bot",
            "email": "bot@spam.example",
            "message": "Buy cheap backlinks right now!",
            "website": "https://spam.example",
        },
    )

    assert response.status_code == 200
    mock_send.assert_not_called()


def test_contact_rate_limits_per_ip(monkeypatch: pytest.MonkeyPatch) -> None:
    mock_send = MagicMock(return_value={"id": "email_123"})
    monkeypatch.setattr(resend.Emails, "send", mock_send)

    client = TestClient(create_app())
    valid_body = {
        "name": "Test Visitor",
        "email": "visitor@example.com",
        "message": "Testing rate limit behavior on contact endpoint.",
        "website": "",
    }

    for _ in range(5):
        res = client.post(
            "/api/contact",
            json=valid_body,
            headers={"X-Forwarded-For": "203.0.113.42"},
        )
        assert res.status_code == 200

    blocked = client.post(
        "/api/contact",
        json=valid_body,
        headers={"X-Forwarded-For": "203.0.113.42"},
    )
    assert blocked.status_code == 429
    assert mock_send.call_count == 5

    # Different IP is still allowed
    other_ip = client.post(
        "/api/contact",
        json=valid_body,
        headers={"X-Forwarded-For": "203.0.113.99"},
    )
    assert other_ip.status_code == 200
    assert mock_send.call_count == 6


def test_cors_allows_only_configured_frontend_origin() -> None:
    client = TestClient(create_app())

    allowed = client.options(
        "/api/contact",
        headers={
            "Origin": "http://localhost:3000",
            "Access-Control-Request-Method": "POST",
        },
    )
    assert allowed.headers.get("access-control-allow-origin") == "http://localhost:3000"

    disallowed = client.options(
        "/api/contact",
        headers={
            "Origin": "https://untrusted.example.com",
            "Access-Control-Request-Method": "POST",
        },
    )
    assert disallowed.headers.get("access-control-allow-origin") is None
