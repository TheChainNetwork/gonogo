import json
import unittest

from gonogo_client import GoNoGo, GoNoGoError


class Session:
    def __init__(self, status, body):
        self.status_code, self.text = status, body if isinstance(body, str) else json.dumps(body)

    def post(self, url, json, timeout):
        self.url, self.sent = url, json
        return self


class ClientTest(unittest.TestCase):
    def test_free(self):
        s = Session(200, {"verdict": "proceed"})
        self.assertEqual(GoNoGo(session=s).check("example.org")["verdict"], "proceed")
        self.assertEqual(s.url, "https://gonogoapi.com/v1/check/test")
        self.assertEqual(s.sent, {"url": "example.org"})

    def test_paid(self):
        s = Session(200, {"verdict": "stop"})
        GoNoGo(paid=True, session=s).check("a.org", amount_usd=5)
        self.assertEqual(s.url, "https://gonogoapi.com/v1/check")
        with self.assertRaises(GoNoGoError):
            GoNoGo(paid=True)

    def test_errors(self):
        for status, body, code in [(429, {"error": "free_allowance_used"}, "free_allowance_used"), (402, {}, "payment_required"), (200, "<html>", "bad_response")]:
            with self.assertRaises(GoNoGoError) as e:
                GoNoGo(session=Session(status, body)).check("a.org")
            self.assertEqual((e.exception.status, e.exception.code), (status, code))


if __name__ == "__main__":
    unittest.main()
