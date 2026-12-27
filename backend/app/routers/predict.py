from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status

from ..deps import get_current_user
from ..models import User
from ..schemas import PredictOut
from ..services.audio import predict_from_bytes

router = APIRouter(prefix="/api", tags=["predict"])

MAX_BYTES = 5 * 1024 * 1024


@router.post("/predict", response_model=PredictOut)
async def predict(file: UploadFile = File(...), user: User = Depends(get_current_user)):
    data = await file.read()
    if not data:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Empty file")
    if len(data) > MAX_BYTES:
        raise HTTPException(status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, "File too large (max 5 MB)")
    try:
        out = predict_from_bytes(data)
    except FileNotFoundError as exc:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, str(exc))
    except Exception:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Could not read this audio — send a .wav file")

    return PredictOut(
        verdict=out["verdict"],
        confidence=out["confidence"],
        features=out["features"],
        note="Screening aid only — not a certified safety verdict.",
    )
