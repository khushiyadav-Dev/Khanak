from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field

Role = Literal["citizen", "engineer", "admin"]
Material = Literal["concrete", "iron"]
Verdict = Literal["Normal", "Warning", "Danger"]
Status = Literal[
    "submitted", "ai_screened", "under_review", "verified",
    "disputed", "repair_scheduled", "repaired", "closed",
]


# ---------- auth ----------
class SignupIn(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    phone: str | None = None
    role: Literal["citizen", "engineer"] = "citizen"


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    email: EmailStr
    role: str
    is_verified: bool
    created_at: datetime


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# ---------- engineer ----------
class EngineerApplyIn(BaseModel):
    degree: str
    branch: str
    college: str
    grad_year: int
    certificate_url: str | None = None
    iei_no: str | None = None
    linkedin: str | None = None


class EngineerProfileOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    user_id: str
    degree: str
    branch: str
    college: str
    grad_year: int
    certificate_url: str | None = None
    iei_no: str | None = None
    linkedin: str | None = None
    status: str
    reject_reason: str | None = None
    created_at: datetime


class VerificationDecision(BaseModel):
    action: Literal["approve", "reject"]
    reason: str | None = None


# ---------- reports ----------
class AudioResultIn(BaseModel):
    verdict: Verdict
    confidence: float = Field(ge=0, le=1)
    duration: float = 2.0
    url: str | None = None


class ReportCreateIn(BaseModel):
    bridge_name: str = Field(min_length=2, max_length=160)
    city: str = Field(min_length=2, max_length=120)
    area: str = Field(min_length=2, max_length=160)
    lat: float | None = None
    lng: float | None = None
    material: Material = "concrete"
    problem_text: str = Field(default="", max_length=500)
    audio: list[AudioResultIn] = Field(default_factory=list)


class PhotoIn(BaseModel):
    url: str
    caption: str | None = None


class StatusChangeIn(BaseModel):
    status: Status
    note: str | None = None


class ReviewIn(BaseModel):
    agrees_with_ai: bool = True
    severity: Literal["low", "medium", "high"] = "medium"
    comment: str = Field(min_length=3, max_length=1000)
    recommended_action: str = Field(default="", max_length=500)


class PredictOut(BaseModel):
    verdict: Verdict
    confidence: float
    features: int
    note: str


class BridgeOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    city: str
    area: str
    lat: float | None = None
    lng: float | None = None
    material: str


class PhotoOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    url: str
    caption: str | None = None
    sort_order: int = 0


class AudioOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    url: str | None = None
    verdict: str
    confidence: float
    duration: float


class ReviewOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    engineer_id: str
    agrees_with_ai: bool
    severity: str
    comment: str
    recommended_action: str
    created_at: datetime


class HistoryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    old_status: str | None = None
    new_status: str
    note: str | None = None
    created_at: datetime


class ReportOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    code: str
    material: str
    problem_text: str
    ai_verdict: str | None = None
    ai_confidence: float | None = None
    final_verdict: str | None = None
    status: str
    created_at: datetime
    updated_at: datetime
    bridge: BridgeOut
    user: UserOut
    photos: list[PhotoOut] = []
    audio: list[AudioOut] = []
    reviews: list[ReviewOut] = []
    history: list[HistoryOut] = []


class ReportListItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    code: str
    material: str
    ai_verdict: str | None = None
    ai_confidence: float | None = None
    final_verdict: str | None = None
    status: str
    created_at: datetime
    bridge: BridgeOut
    user: UserOut
    photo_count: int = 0


class StatsOut(BaseModel):
    reports: int
    verified_engineers: int
    pending_engineers: int
    users: int
    by_verdict: dict[str, int]
