import resend


def send_contact_email(
    *,
    name: str,
    visitor_email: str,
    message: str,
    resend_api_key: str,
    contact_to: str,
) -> None:
    resend.api_key = resend_api_key
    resend.Emails.send(
        {
            "from": "onboarding@resend.dev",
            "to": [contact_to],
            "reply_to": visitor_email,
            "subject": f"Portfolio message from {name}",
            "text": (
                f"Name: {name}\n"
                f"Email: {visitor_email}\n\n"
                f"Message:\n{message}"
            ),
        }
    )
