import base64
from email.mime.text import MIMEText
from googleapiclient.discovery import build
from google.oauth2.credentials import Credentials

def send_email(to_email: str, subject: str, body: str):
    creds = Credentials.from_authorized_user_file(
        "token.json",
        ["https://www.googleapis.com/auth/gmail.send"]
    )

    service = build("gmail", "v1", credentials=creds)

    # ✅ BUILD PROPER MIME MESSAGE
    message = MIMEText(body)
    message["to"] = to_email
    message["from"] = "me"
    message["subject"] = subject

    # ✅ BASE64URL ENCODE
    raw_message = base64.urlsafe_b64encode(
        message.as_bytes()
    ).decode("utf-8")

    # ✅ SEND
    service.users().messages().send(
        userId="me",
        body={"raw": raw_message}
    ).execute()
