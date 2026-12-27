import os
import sys
import tempfile

import pytest
from fastapi.testclient import TestClient

# isolate the test database + model path before importing the app
_tmp = tempfile.mkdtemp()
os.environ["DATABASE_URL"] = f"sqlite:///{_tmp}/test.db"
os.environ["JWT_SECRET"] = "test-secret"
os.environ["MODEL_PATH"] = os.path.join(os.path.dirname(__file__), "..", "app", "ml", "khanak_rf.joblib")

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from app.main import app  # noqa: E402
from app.database import Base, engine  # noqa: E402


@pytest.fixture(scope="session")
def client():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    with TestClient(app) as c:
        yield c


@pytest.fixture()
def citizen(client):
    r = client.post("/api/auth/signup", json={
        "name": "Test Citizen", "email": "citizen@test.dev",
        "password": "password123", "role": "citizen",
    })
    assert r.status_code in (201, 409), r.text
    r = client.post("/api/auth/login", json={"email": "citizen@test.dev", "password": "password123"})
    token = r.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture()
def engineer(client):
    client.post("/api/auth/signup", json={
        "name": "Test Engineer", "email": "engineer@test.dev",
        "password": "password123", "role": "engineer",
    })
    r = client.post("/api/auth/login", json={"email": "engineer@test.dev", "password": "password123"})
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


@pytest.fixture()
def admin(client):
    client.post("/api/auth/signup", json={
        "name": "Test Admin", "email": "admin@test.dev",
        "password": "password123", "role": "citizen",
    })
    # promote to admin directly in the db (admins are never created by signup)
    from sqlalchemy import select
    from app.database import SessionLocal
    from app.models import User
    with SessionLocal() as db:
        u = db.scalar(select(User).where(User.email == "admin@test.dev"))
        u.role = "admin"
        db.commit()
    r = client.post("/api/auth/login", json={"email": "admin@test.dev", "password": "password123"})
    return {"Authorization": f"Bearer {r.json()['access_token']}"}
