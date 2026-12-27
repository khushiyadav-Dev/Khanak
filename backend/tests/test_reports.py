REPORT = {
    "bridge_name": "Naya Pul",
    "city": "Lucknow",
    "area": "Gomti Nagar",
    "lat": 26.85,
    "lng": 81.0,
    "material": "concrete",
    "problem_text": "Pillar pe crack dikh raha hai",
    "audio": [
        {"verdict": "Danger", "confidence": 0.91, "duration": 2.0},
        {"verdict": "Danger", "confidence": 0.87, "duration": 2.0},
        {"verdict": "Warning", "confidence": 0.62, "duration": 2.0},
    ],
}


def test_create_report_needs_login(client):
    assert client.post("/api/reports", json=REPORT).status_code == 401


def test_create_report_consensus(client, citizen):
    r = client.post("/api/reports", json=REPORT, headers=citizen)
    assert r.status_code == 201, r.text
    body = r.json()
    assert body["code"].startswith("K-")
    assert body["ai_verdict"] == "Danger"      # majority of 3 taps
    assert abs(body["ai_confidence"] - 0.80) < 0.01  # average confidence
    assert body["status"] == "ai_screened"


def test_list_reports(client, citizen):
    client.post("/api/reports", json=REPORT, headers=citizen)
    r = client.get("/api/reports")
    assert r.status_code == 200
    assert len(r.json()) >= 1
    assert "bridge" in r.json()[0]


def test_filter_by_material(client, citizen):
    client.post("/api/reports", json=REPORT, headers=citizen)
    iron = dict(REPORT, material="iron", bridge_name="Iron Bridge")
    client.post("/api/reports", json=iron, headers=citizen)
    r = client.get("/api/reports", params={"material": "iron"})
    assert all(x["material"] == "iron" for x in r.json())


def test_add_photos_and_limit(client, citizen):
    rep = client.post("/api/reports", json=REPORT, headers=citizen).json()
    for i in range(6):
        r = client.post(f"/api/reports/{rep['id']}/photos",
                        json={"url": f"https://example.com/p{i}.jpg"}, headers=citizen)
        assert r.status_code == 201
    # 7th photo should be rejected
    r = client.post(f"/api/reports/{rep['id']}/photos",
                    json={"url": "https://example.com/p7.jpg"}, headers=citizen)
    assert r.status_code == 400


def test_report_not_found(client):
    assert client.get("/api/reports/does-not-exist").status_code == 404
