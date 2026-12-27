import io
import os

import joblib
import numpy as np
from scipy.io import wavfile

from ..config import settings
from ..ml.features import SR, extract_features, load_wav

_bundle = None


def get_bundle():
    global _bundle
    if _bundle is None:
        path = settings.model_path
        if not os.path.exists(path):
            raise FileNotFoundError(f"Model not found at {path}. Run ml/train.py first.")
        _bundle = joblib.load(path)
    return _bundle


def predict_from_bytes(data: bytes) -> dict:
    """wav bytes -> verdict + confidence (0-1)."""
    sr, y = wavfile.read(io.BytesIO(data))
    if y.ndim > 1:
        y = y.mean(axis=1)
    if y.dtype.kind == "i":
        y = y / np.iinfo(y.dtype).max
    y = y.astype(np.float32)
    if sr != SR:
        n = int(len(y) * SR / sr)
        y = np.interp(np.linspace(0, len(y) - 1, n), np.arange(len(y)), y).astype(np.float32)

    feats = extract_features(y)[0].reshape(1, -1)
    bundle = get_bundle()
    model = bundle["model"]
    proba = model.predict_proba(feats)[0]
    idx = int(np.argmax(proba))
    labels = list(bundle["labels"])
    return {
        "verdict": labels[idx],
        "confidence": round(float(proba[idx]), 3),
        "features": int(feats.shape[1]),
    }
