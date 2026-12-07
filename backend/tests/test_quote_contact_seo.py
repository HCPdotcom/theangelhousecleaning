# Quote form (POST /api/contact) validation, quote alerts, admin contacts, static SEO assets
import os
import time
import subprocess
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")
ADMIN = {"email": "theangelhc@gmail.com", "password": "VaultRiver!CleanOps47"}
LOG = "/var/log/supervisor/backend.err.log"
CREATED = []


def _post(payload):
    return requests.post(f"{BASE_URL}/api/contact", json=payload, timeout=40)


def _base(**kw):
    d = {"name": "QA TEST Quote", "serviceType": "residential", "city": "Frisco",
         "phone": "", "email": "", "preferredContact": ""}
    d.update(kw)
    return d


def _log_has(text, tries=6):
    for _ in range(tries):
        out = subprocess.run(["tail", "-n", "400", LOG], capture_output=True, text=True).stdout
        if text in out:
            return True
        time.sleep(1)
    return False


@pytest.fixture(scope="module")
def admin_token():
    r = requests.post(f"{BASE_URL}/api/admin/login", json=ADMIN, timeout=20)
    if r.status_code != 200:
        pytest.skip("admin login failed")
    return r.json()["token"]


# --- Validation (422) ---
class TestQuoteValidation:
    @pytest.mark.parametrize("payload,needle", [
        (_base(city="", phone="9725551234"), "city"),
        (_base(city="   ", phone="9725551234"), "city"),
        (_base(preferredContact="call", email="qa@example.com"), "phone number so we can call"),
        (_base(preferredContact="text", email="qa@example.com"), "phone number so we can text"),
        (_base(preferredContact="email", phone="9725551234"), "email address so we can email"),
        (_base(), "phone number or an email"),
        (_base(phone="123"), "valid phone"),
        (_base(preferredContact="fax", phone="9725551234"), ""),
        (_base(email="not-an-email"), ""),
    ])
    def test_invalid_returns_422(self, payload, needle):
        r = _post(payload)
        assert r.status_code == 422, r.text
        if needle:
            assert needle in r.text

    def test_partner_requires_email_phone_message(self):
        p = {"name": "QA TEST Partner", "serviceType": "commercial", "isPartnerInquiry": True,
             "email": "qa@example.com", "phone": "", "message": "hi"}
        assert _post(p).status_code == 422
        p.update(phone="9725551234", message="")
        assert _post(p).status_code == 422


# --- Success + alerts ---
class TestQuoteSuccess:
    @pytest.mark.parametrize("payload", [
        _base(name="QA TEST Res Call", preferredContact="call", phone="9725551234"),
        _base(name="QA TEST Com Email", serviceType="commercial", preferredContact="email",
              email="qa.test@example.com", businessName="QA TEST Biz", city="Plano"),
        _base(name="QA TEST Res NoPref PhoneOnly", phone="9725550000"),
        _base(name="QA TEST Res NoPref EmailOnly", email="qa.only@example.com"),
    ])
    def test_quote_201_and_alert(self, payload):
        r = _post(payload)
        assert r.status_code == 201, r.text
        d = r.json()
        assert d["status"] == "received" and isinstance(d["id"], str)
        CREATED.append(d["id"])
        assert _log_has(f"Quote alert sent for {d['id']}"), "quote alert log missing"

    def test_partner_201_no_alert(self):
        p = {"name": "QA TEST Partner OK", "serviceType": "commercial", "isPartnerInquiry": True,
             "email": "qa.partner@example.com", "phone": "9725551111", "message": "QA TEST company",
             "businessName": "QA TEST Partner Co"}
        r = _post(p)
        assert r.status_code == 201, r.text
        cid = r.json()["id"]
        CREATED.append(cid)
        time.sleep(3)
        assert not _log_has(f"Quote alert sent for {cid}", tries=1)
        assert not _log_has(f"Quote alert failed for {cid}", tries=1)


# --- Admin contacts list handles missing email/phone ---
class TestAdminContacts:
    def test_requires_auth(self):
        assert requests.get(f"{BASE_URL}/api/admin/contacts", timeout=20).status_code in (401, 403)

    def test_list_includes_new_fields(self, admin_token):
        r = requests.get(f"{BASE_URL}/api/admin/contacts",
                         headers={"Authorization": f"Bearer {admin_token}"}, timeout=20)
        assert r.status_code == 200
        items = {c["id"]: c for c in r.json()}
        for cid in CREATED:
            assert cid in items
        phone_only = [c for c in items.values() if c["name"] == "QA TEST Res NoPref PhoneOnly"]
        assert phone_only and phone_only[0]["email"] == "" and phone_only[0]["city"] == "Frisco"
        call = [c for c in items.values() if c["name"] == "QA TEST Res Call"]
        assert call and call[0]["preferredContact"] == "call" and call[0]["emailSent"] is True


# --- Static SEO assets ---
class TestStatic:
    @pytest.mark.parametrize("path,ctype", [
        ("/robots.txt", "text"), ("/sitemap.xml", "xml"),
        ("/og-commercial-1200x630.jpg", "image"), ("/og-residential-1200x630.jpg", "image"),
        ("/og-contact-1200x630.jpg", "image"), ("/og-angel-house-1200x630.png", "image"),
        ("/images/crew-hero.jpg", "image"),
    ])
    def test_static(self, path, ctype):
        r = requests.get(f"{BASE_URL}{path}", timeout=20)
        assert r.status_code == 200
        assert ctype in r.headers.get("content-type", "")
