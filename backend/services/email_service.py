"""Quote-alert emails for The Angel House Cleaning via Emergent managed email."""

from __future__ import annotations

import ipaddress
import logging
import os
import re
from html import escape
from html.parser import HTMLParser
from typing import Any, Mapping
from urllib.parse import urlparse

import httpx

logger = logging.getLogger(__name__)

EMAIL_BASE_URL = "https://integrations.emergentagent.com"

CONTACT_LABELS = {"call": "Call", "text": "Text", "email": "Email"}

_SHORTENERS = ("bit.ly", "tinyurl.com", "t.co", "is.gd", "cutt.ly", "goo.gl", "rebrand.ly")
_CRED_ASK = ("reply with your password", "reply with the code", "send your password", "cvv",
             "send us your password", "enter your password below", "confirm your card number",
             "your full card number", "seed phrase", "recovery phrase", "verify your card",
             "social security number", "confirm your bank details")
_HOSTISH = re.compile(r"\b(?:https?://)?((?:[a-z0-9-]+\.)+[a-z]{2,})", re.I)


def _host_ok(host: str) -> bool:
    if not host or "xn--" in host:
        return False
    try:
        ipaddress.ip_address(host)
        return False
    except ValueError:
        pass
    return not any(host == s or host.endswith("." + s) for s in _SHORTENERS)


def _same_site(shown: str, real: str) -> bool:
    return shown == real or real.endswith("." + shown) or shown.endswith("." + real)


class _EmailScan(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tags, self.urls, self.anchors = set(), [], []
        self._href, self._text = None, []

    def handle_starttag(self, tag, attrs):
        self.tags.add(tag.lower())
        self.urls += [v for k, v in attrs if k.lower() in ("href", "src") and v]
        if tag.lower() == "a":
            self._href = dict((k.lower(), v) for k, v in attrs).get("href")
            self._text = []

    def handle_data(self, data):
        if self._href is not None:
            self._text.append(data)

    def handle_endtag(self, tag):
        if tag.lower() == "a" and self._href is not None:
            self.anchors.append((self._href, "".join(self._text)))
            self._href, self._text = None, []


def _assert_safe_email(subject: str, html: str) -> None:
    scan = _EmailScan()
    scan.feed(html)
    if scan.tags & {"form", "input", "textarea", "select"}:
        raise ValueError("No forms or input fields in email (G2)")
    body = f"{subject}\n{html}".lower()
    for p in _CRED_ASK:
        if p in body:
            raise ValueError(f"Email asks the recipient for credentials: {p!r} (G2)")
    for url in scan.urls:
        low = url.strip().lower()
        if low.startswith(("mailto:", "tel:", "cid:", "#")):
            continue
        if not low.startswith("https://"):
            raise ValueError(f"Email links/assets must be absolute https: {url!r} (G3)")
        host = urlparse(low).hostname or ""
        if not _host_ok(host) or urlparse(low).username is not None:
            raise ValueError(f"Shortened, numeric-host or credential-bearing URL: {url!r} (G3)")
    for href, text in scan.anchors:
        real = urlparse(href.strip().lower()).hostname or ""
        if not real:
            continue
        for m in _HOSTISH.finditer(text):
            if not _same_site(m.group(1).lower(), real):
                raise ValueError(f"Anchor text {m.group(1)!r} ≠ real link host {real!r} (G3)")


async def _send(*, to: str, subject: str, html: str, reply_to: str | None) -> str:
    _assert_safe_email(subject, html)
    payload = {"to": [to], "subject": subject, "html": html, "from_name": os.environ["EMAIL_FROM_NAME"]}
    if reply_to:
        payload["contact_email"] = reply_to
    async with httpx.AsyncClient(timeout=30) as client:
        resp = await client.post(
            f"{EMAIL_BASE_URL}/api/v1/email/send",
            headers={"X-Email-Key": os.environ["EMERGENT_EMAIL_KEY"]},
            json=payload,
        )
    if resp.status_code >= 400:
        try:
            body = resp.json()
        except ValueError:
            body = {}
        if body.get("code") in ("insufficient_credits", "integration_disabled", "daily_limit_reached"):
            logger.warning("Email paused: %s (%s): %s", body.get("code"), resp.status_code, body.get("message", ""))
        resp.raise_for_status()
    return resp.json().get("id", "")


def _build_quote_html(s: Mapping[str, Any]) -> str:
    service = (s.get("serviceType") or "").capitalize()
    pref = CONTACT_LABELS.get(s.get("preferredContact") or "", "No preference specified")
    email = s.get("email") or ""
    phone = s.get("phone") or ""
    rows = [
        ("Service Type", service),
        ("Service City", s.get("city") or "—"),
        ("Preferred Contact", pref),
        ("Name", s.get("name", "")),
        ("Phone", phone or "Not provided"),
        ("Email", email or "Not provided"),
        ("Business", s.get("businessName") or "—"),
        ("Property Type", s.get("propertyType") or "—"),
        ("Square Footage", s.get("squareFootage") or "—"),
        ("Frequency", s.get("frequency") or "—"),
        ("Submitted At", s.get("createdAt", "")),
    ]
    row_html = "".join(
        f'<tr><td style="padding:8px 12px;border-bottom:1px solid #eee;color:#191970;font-weight:600;width:170px;">{escape(str(k))}</td>'
        f'<td style="padding:8px 12px;border-bottom:1px solid #eee;color:#222;">{escape(str(v))}</td></tr>'
        for k, v in rows
    )
    message = escape(str(s.get("message") or "(no additional details)")).replace("\n", "<br/>")
    reply_hint = "Reply to this email to respond to the customer." if email else "The customer did not leave an email — please call or text them."
    return f"""<!doctype html>
<html><body style="margin:0;padding:0;background:#f4f6fb;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4f6fb;padding:24px 0;">
    <tr><td align="center">
      <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="background:#ffffff;border-radius:12px;overflow:hidden;">
        <tr><td style="background:#191970;padding:20px 28px;">
          <div style="color:#66CC33;font-size:13px;letter-spacing:2px;text-transform:uppercase;">The Angel House Cleaning</div>
          <div style="color:#ffffff;font-size:22px;font-weight:700;margin-top:4px;">New {escape(service)} Quote Request</div>
        </td></tr>
        <tr><td style="padding:24px 28px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;font-size:14px;">{row_html}</table>
          <div style="margin-top:20px;padding:14px 16px;background:#f7faf3;border-left:4px solid #66CC33;border-radius:6px;color:#222;font-size:14px;line-height:1.5;">
            <div style="font-weight:600;color:#191970;margin-bottom:6px;">Message</div>{message}
          </div>
        </td></tr>
        <tr><td style="padding:16px 28px 24px;color:#8a8aa0;font-size:12px;">{escape(reply_hint)}<br/>Sent by The Angel House Cleaning website quote form.</td></tr>
      </table>
    </td></tr>
  </table>
</body></html>"""


async def send_contact_notification(submission: Mapping[str, Any]) -> bool:
    to_addr = os.environ["QUOTE_ALERT_EMAIL"].strip()
    service = (submission.get("serviceType") or "").capitalize()
    city = submission.get("city") or "City not given"
    subject = f"New {service} Quote Request — {city} — {submission.get('name', 'Website lead')}"
    try:
        msg_id = await _send(to=to_addr, subject=subject, html=_build_quote_html(submission),
                             reply_to=submission.get("email") or None)
        logger.info("Quote alert sent for %s (id=%s)", submission.get("id"), msg_id)
        return True
    except Exception as exc:  # noqa: BLE001
        logger.exception("Quote alert failed for %s: %s", submission.get("id"), exc)
        return False


async def send_review_notification(review: Mapping[str, Any]) -> bool:
    logger.info("Review alerts paused; review %s saved", review.get("id"))
    return False
