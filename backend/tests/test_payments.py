"""Backend tests for Stripe payments endpoints."""
import os
import time
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://cari-fatura-4--5quch0hd.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"


@pytest.fixture(scope="module")
def session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


# --- /api root ---
def test_api_root(session):
    r = session.get(f"{API}/")
    assert r.status_code == 200
    assert "message" in r.json()


# --- Stripe checkout happy path ---
class TestCheckout:
    def test_create_checkout_success_cad(self, session):
        payload = {
            "amount": 99.98,
            "currency": "CAD",
            "description": "TEST_InvoiceBank CAD invoice",
            "origin_url": BASE_URL,
            "reference": "TEST_INV-0004",
        }
        r = session.post(f"{API}/payments/checkout", json=payload)
        assert r.status_code == 200, r.text
        data = r.json()
        assert "checkout_url" in data and "session_id" in data
        assert data["checkout_url"].startswith("https://checkout.stripe.com/")
        assert data["session_id"].startswith("cs_")
        # persisted -> status endpoint reachable
        sid = data["session_id"]
        s2 = session.get(f"{API}/payments/status/{sid}")
        assert s2.status_code == 200
        body = s2.json()
        assert body["session_id"] == sid
        assert body["payment_status"] in ("pending", "paid")

    def test_checkout_rejects_zero_amount(self, session):
        r = session.post(f"{API}/payments/checkout", json={
            "amount": 0, "currency": "CAD",
            "description": "x", "origin_url": BASE_URL, "reference": ""})
        assert r.status_code in (400, 422)

    def test_checkout_rejects_negative_amount(self, session):
        r = session.post(f"{API}/payments/checkout", json={
            "amount": -5, "currency": "CAD",
            "description": "x", "origin_url": BASE_URL, "reference": ""})
        assert r.status_code in (400, 422)

    def test_checkout_rejects_unsupported_currency(self, session):
        r = session.post(f"{API}/payments/checkout", json={
            "amount": 10, "currency": "XYZ",
            "description": "x", "origin_url": BASE_URL, "reference": ""})
        assert r.status_code in (400, 422)

    def test_checkout_rejects_missing_description(self, session):
        r = session.post(f"{API}/payments/checkout", json={
            "amount": 10, "currency": "CAD",
            "description": "", "origin_url": BASE_URL, "reference": ""})
        assert r.status_code in (400, 422)

    def test_checkout_try_currency(self, session):
        r = session.post(f"{API}/payments/checkout", json={
            "amount": 50, "currency": "TRY",
            "description": "TEST_TRY payment",
            "origin_url": BASE_URL, "reference": ""})
        assert r.status_code == 200
        assert r.json()["checkout_url"].startswith("https://checkout.stripe.com/")


# --- /api/payments/status ---
class TestPaymentStatus:
    def test_status_unknown_returns_404(self, session):
        r = session.get(f"{API}/payments/status/cs_unknown_bogus_{int(time.time())}")
        assert r.status_code == 404

    def test_status_returns_pending_before_payment(self, session):
        create = session.post(f"{API}/payments/checkout", json={
            "amount": 12.50, "currency": "CAD",
            "description": "TEST_pending check",
            "origin_url": BASE_URL, "reference": "TEST_pend"})
        assert create.status_code == 200
        sid = create.json()["session_id"]
        r = session.get(f"{API}/payments/status/{sid}")
        assert r.status_code == 200
        data = r.json()
        assert data["payment_status"] == "pending"
        assert data["status"] == "initiated"


# --- /api/stripe/webhook signature ---
class TestWebhook:
    def test_webhook_rejects_invalid_signature(self, session):
        r = session.post(f"{API}/stripe/webhook",
                         data=b'{"id":"evt_test","type":"checkout.session.completed","data":{"object":{"id":"cs_test"}}}',
                         headers={"stripe-signature": "t=1,v1=invalid", "Content-Type": "application/json"})
        assert r.status_code == 400

    def test_webhook_rejects_missing_signature(self, session):
        r = session.post(f"{API}/stripe/webhook",
                         data=b'{}',
                         headers={"Content-Type": "application/json"})
        assert r.status_code == 400
