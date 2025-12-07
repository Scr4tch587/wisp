"""Pytest-compatible integration smoke test for the running backend + Supabase.

This converts the original script-style test into a pytest test. Place this file
in `Project/tests/` and run with the project's venv active (pytest will skip the
test if required Supabase settings are missing):

  cd Project
  source venv/bin/activate
  pytest tests/test_supabase_wisps.py -q

The test will be skipped when `settings.SUPABASE_JWT_SECRET` is not set.
"""
from __future__ import annotations

import time
import uuid
import sys
from pathlib import Path

import pytest
import requests
from jose import jwt

# Ensure we can import the backend app package from Project/src/backend
HERE = Path(__file__).resolve()
PROJECT_ROOT = HERE.parents[1]
BACKEND_SRC = PROJECT_ROOT / "src" / "backend"
sys.path.insert(0, str(BACKEND_SRC))

from app.core.config import settings


def endpoint(path: str) -> str:
    p = path.lstrip("/")
    return f"{BASE}/{p}"


def try_post(url: str, *args, **kwargs):
    r = requests.post(url, *args, **kwargs)
    if r.status_code == 404:
        return None
    return r


def make_token(sub: str, lifetime_seconds: int = 3600) -> str:
    now = int(time.time())
    payload = {
        "sub": sub,
        "aud": "authenticated",
        "iss": f"{settings.SUPABASE_URL}/auth/v1",
        "iat": now,
        "exp": now + lifetime_seconds,
    }
    token = jwt.encode(payload, settings.SUPABASE_JWT_SECRET, algorithm="HS256")
    return token


def pretty(resp: requests.Response):
    try:
        return resp.status_code, resp.json()
    except Exception:
        return resp.status_code, resp.text


@pytest.mark.integration
def test_supabase_wisps_end_to_end():
    """E2E smoke test: create -> list -> get -> update -> delete -> confirm 404.

    This test requires a running backend at 127.0.0.1:8000 and a valid
    SUPABASE_* configuration in `app.core.config.settings` (loaded from .env).
    If the SUPABASE_JWT_SECRET is not set the test will be skipped.
    """

    # Skip if not configured for integration run
    if not getattr(settings, "SUPABASE_JWT_SECRET", None):
        pytest.skip("SUPABASE_JWT_SECRET not set in settings — skipping Supabase integration test")

    global BASE
    BASE = f"http://127.0.0.1:8000{settings.API_V1_STR}"

    # Create a short-lived token for a random user
    user_id = str(uuid.uuid4())
    token = make_token(user_id)
    headers = {"Authorization": f"Bearer {token}"}

    create_payload = {
        "transcript": "Test smoke wisp from pytest",
        "parsed_versions": [
            {"title": "Test item", "description": "Do something", "priority": "medium", "confidence": 0.9}
        ],
    }

    # 1) Create (try fallback if prefixing differs)
    r = try_post(endpoint("/wisps/"), json=create_payload, headers=headers, timeout=10)
    if r is None:
        r = requests.post(f"http://127.0.0.1:8000/api/v1/wisps/wisps/", json=create_payload, headers=headers, timeout=10)

    status, body = pretty(r)
    assert status == 201, f"Create failed: {status} {body}"

    wisp = r.json()
    wisp_id = wisp["id"]

    # 2) List
    r = requests.get(f"{BASE}/wisps/", headers=headers, timeout=10)
    status, body = pretty(r)
    assert status == 200, f"List failed: {status} {body}"

    # 3) Get by id
    r = requests.get(f"{BASE}/wisps/{wisp_id}", headers=headers, timeout=10)
    status, body = pretty(r)
    assert status == 200, f"Get by id failed: {status} {body}"

    # 4) Update: set status and select parsed version id if present
    selected_pv = wisp.get("parsed_versions", [])[0]["id"] if wisp.get("parsed_versions") else None
    update_payload = {"status": "reviewed", "selected_parsed_version_id": selected_pv}
    r = requests.put(f"{BASE}/wisps/{wisp_id}", json=update_payload, headers=headers, timeout=10)
    status, body = pretty(r)
    assert status in (200, 204), f"Update failed: {status} {body}"

    # 5) Delete
    r = requests.delete(f"{BASE}/wisps/{wisp_id}", headers=headers, timeout=10)
    status, body = pretty(r)
    assert status in (200, 204), f"Delete failed: {status} {body}"

    # 6) Confirm deleted (should be 404)
    r = requests.get(f"{BASE}/wisps/{wisp_id}", headers=headers, timeout=10)
    status, body = pretty(r)
    assert status == 404, f"Expected 404 after delete, got: {status} {body}"
