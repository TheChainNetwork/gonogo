"""Check a merchant before your AI agent pays it."""
from __future__ import annotations

import json
import urllib.error
import urllib.request
from typing import Any, Optional

__all__ = ["GoNoGo", "GoNoGoError", "check_merchant"]
__version__ = "0.1.0"


class GoNoGoError(Exception):
    def __init__(self, message: str, status: Optional[int] = None, code: Optional[str] = None, body: Any = None):
        super().__init__(message)
        self.status, self.code, self.body = status, code, body


class GoNoGo:
    """GoNoGo client. Free by default: 100 checks a day per IP address.

    For paid checks, pass paid=True and a requests-style session that can pay x402 requests.
    """

    def __init__(self, paid: bool = False, session: Any = None, base_url: str = "https://gonogoapi.com", timeout: float = 15):
        if paid and session is None:
            raise GoNoGoError("Paid checks need an x402-enabled session. See the README.", code="payment_session_required")
        self.session, self.timeout = session, timeout
        self.url = base_url.rstrip("/") + ("/v1/check" if paid else "/v1/check/test")

    def check(self, url: str, business_name: Optional[str] = None, country: Optional[str] = None, amount_usd: Optional[float] = None) -> dict:
        fields = {"url": url, "business_name": business_name, "country": country, "amount_usd": amount_usd}
        status, raw = self._post({k: v for k, v in fields.items() if v is not None})
        try:
            body = json.loads(raw)
        except ValueError:
            body = None
        if status != 200 or not isinstance(body, dict):
            info = body if isinstance(body, dict) else {}
            code = "payment_required" if status == 402 else info.get("error", "bad_response")
            raise GoNoGoError(info.get("message", f"GoNoGo answered with status {status}."), status, code, body)
        return body

    def _post(self, payload: dict) -> tuple:
        if self.session is not None:
            r = self.session.post(self.url, json=payload, timeout=self.timeout)
            return r.status_code, r.text
        req = urllib.request.Request(
            self.url,
            data=json.dumps(payload).encode(),
            headers={"content-type": "application/json", "user-agent": f"gonogo-client-python/{__version__}"},
        )
        try:
            with urllib.request.urlopen(req, timeout=self.timeout) as r:
                return r.status, r.read().decode()
        except urllib.error.HTTPError as e:
            return e.code, e.read().decode()
        except OSError as e:
            raise GoNoGoError(f"Could not reach GoNoGo: {e}", code="network_error") from e


def check_merchant(url: str, business_name: Optional[str] = None, country: Optional[str] = None, amount_usd: Optional[float] = None) -> dict:
    """Check a merchant website before paying it. Returns verdict, score, summary and signals.

    On "stop", do not pay. On "caution", ask the user first.
    """
    return GoNoGo().check(url, business_name, country, amount_usd)
