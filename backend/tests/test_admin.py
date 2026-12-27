REPORT = {
    "bridge_name": "Test Bridge",
    "city": "Lucknow",
    "area": "Test Area",
    "material": "concrete",
    "problem_text": "test",
    "audio": [{"verdict": "Warning", "confidence": 0.7, "duration": 2.0}],
}

APPLY = {
    "degree": "B.Tech",
    "branch": "Civil Engineering",
    "college": "MG Institute",
    "grad_year": 2024,
    "certificate_url": "https://example.com/cert.jpg",
    "linkedin": "https://linkedin.com/in/test",
}


def test_engineer_cannot_review_before_verification(client, engineer, citizen):
    rep = client.post("/api/reports", json=REPORT, headers=citizen).json()
    r = client.post(f"/api/reports/{rep['id']}/review",
                    json={"agrees_with_ai": True, "severity": "high",
                          "comment": "Looks bad", "recommended_action": "Repair now"},
                    headers=engineer)
    assert r.status_code == 403


def test_full_verification_flow(client, engineer, admin, citizen):
    # 1. engineer applies
    r = client.post("/api/engineers/apply", json=APPLY, headers=engineer)
    assert r.status_code == 200, r.text
    assert r.json()["status"] == "pending"

    # 2. admin sees the application
    r = client.get("/api/admin/verifications", headers=admin)
    assert r.status_code == 200
    assert any(x["email"] == "engineer@test.dev" for x in r.json())

    # 3. admin approves
    r = client.get("/api/admin/verifications", headers=admin).json()
    uid = next(x["user_id"] for x in r if x["email"] == "engineer@test.dev")
    r = client.post(f"/api/admin/verifications/{uid}",
                    json={"action": "approve"}, headers=admin)
    assert r.status_code == 200
    assert r.json()["is_verified"] is True

    # 4. engineer can now see the queue and review
    r = client.get("/api/engineers/queue", headers=engineer)
    assert r.status_code == 200

    rep = client.post("/api/reports", json=REPORT, headers=citizen).json()
    r = client.post(f"/api/reports/{rep['id']}/review",
                    json={"agrees_with_ai": True, "severity": "high",
                          "comment": "Crack is real, needs repair", "recommended_action": "Call contractor"},
                    headers=engineer)
    assert r.status_code == 201, r.text
    body = r.json()
    assert body["status"] == "verified"
    assert body["final_verdict"] == "Warning"
    assert len(body["reviews"]) == 1

    # 5. second review from the same engineer is blocked
    r = client.post(f"/api/reports/{rep['id']}/review",
                    json={"agrees_with_ai": True, "severity": "low",
                          "comment": "again", "recommended_action": "x"},
                    headers=engineer)
    assert r.status_code == 409


def test_admin_stats(client, admin):
    r = client.get("/api/admin/stats", headers=admin)
    assert r.status_code == 200
    body = r.json()
    assert "reports" in body and "verified_engineers" in body


def test_admin_endpoints_are_protected(client, citizen):
    assert client.get("/api/admin/stats", headers=citizen).status_code == 403
    assert client.get("/api/admin/verifications", headers=citizen).status_code == 403
