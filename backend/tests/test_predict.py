import io
import wave

import numpy as np


def _wav_bytes(freq: float, dur: float = 0.8) -> bytes:
    sr = 22050
    t = np.arange(int(sr * dur)) / sr
    y = np.sin(2 * np.pi * freq * t) * np.exp(-t / 0.15)
    y = (y / np.max(np.abs(y)) * 0.8 * 32767).astype(np.int16)
    buf = io.BytesIO()
    with wave.open(buf, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(y.tobytes())
    return buf.getvalue()


def test_predict_requires_login(client):
    r = client.post("/api/predict", files={"file": ("tap.wav", _wav_bytes(800), "audio/wav")})
    assert r.status_code == 401


def test_predict_returns_verdict(client, citizen):
    r = client.post("/api/predict",
                    files={"file": ("tap.wav", _wav_bytes(800), "audio/wav")},
                    headers=citizen)
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["verdict"] in ("Normal", "Warning", "Danger")
    assert 0 <= body["confidence"] <= 1
    assert body["features"] == 22


def test_predict_rejects_garbage(client, citizen):
    r = client.post("/api/predict",
                    files={"file": ("x.wav", b"not a wav file", "audio/wav")},
                    headers=citizen)
    assert r.status_code == 400
