def test_signup_and_login(client):
    r = client.post("/api/auth/signup", json={
        "name": "Asha", "email": "asha@test.dev", "password": "password123", "role": "citizen",
    })
    assert r.status_code == 201
    body = r.json()
    assert body["user"]["role"] == "citizen"
    assert body["access_token"]

    r = client.post("/api/auth/login", json={"email": "asha@test.dev", "password": "password123"})
    assert r.status_code == 200


def test_wrong_password(client):
    client.post("/api/auth/signup", json={
        "name": "Ravi", "email": "ravi@test.dev", "password": "password123", "role": "citizen",
    })
    r = client.post("/api/auth/login", json={"email": "ravi@test.dev", "password": "wrongpass"})
    assert r.status_code == 401


def test_duplicate_email(client):
    payload = {"name": "Dup", "email": "dup@test.dev", "password": "password123", "role": "citizen"}
    assert client.post("/api/auth/signup", json=payload).status_code == 201
    assert client.post("/api/auth/signup", json=payload).status_code == 409


def test_me_requires_token(client):
    assert client.get("/api/auth/me").status_code == 401


def test_me_returns_user(client, citizen):
    r = client.get("/api/auth/me", headers=citizen)
    assert r.status_code == 200
    assert r.json()["email"] == "citizen@test.dev"
