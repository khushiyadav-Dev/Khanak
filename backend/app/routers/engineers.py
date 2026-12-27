from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from ..database import get_db
from ..deps import get_current_user, require_verified_engineer
from ..models import EngineerProfile, Report, User
from ..schemas import EngineerApplyIn, EngineerProfileOut, ReportListItem

router = APIRouter(prefix="/api/engineers", tags=["engineers"])


@router.post("/apply", response_model=EngineerProfileOut)
def apply(payload: EngineerApplyIn, db: Session = Depends(get_db),
          user: User = Depends(get_current_user)):
    if user.role != "engineer":
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Sign up as an engineer to apply")
    profile = db.get(EngineerProfile, user.id)
    if not profile:
        profile = EngineerProfile(user_id=user.id)
        db.add(profile)

    profile.degree = payload.degree
    profile.branch = payload.branch
    profile.college = payload.college
    profile.grad_year = payload.grad_year
    profile.certificate_url = payload.certificate_url
    profile.iei_no = payload.iei_no
    profile.linkedin = payload.linkedin
    profile.status = "pending"
    profile.reject_reason = None
    db.commit()
    db.refresh(profile)
    return profile


@router.get("/me", response_model=EngineerProfileOut)
def my_profile(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    profile = db.get(EngineerProfile, user.id)
    if not profile:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No engineer profile")
    return profile


@router.get("/queue", response_model=list[ReportListItem])
def queue(db: Session = Depends(get_db), engineer: User = Depends(require_verified_engineer)):
    """Reports that still need an engineer review."""
    rows = db.scalars(
        select(Report)
        .where(Report.status.in_(["submitted", "ai_screened", "under_review"]))
        .options(selectinload(Report.bridge), selectinload(Report.user),
                 selectinload(Report.photos))
        .order_by(Report.created_at.desc())
    ).all()
    return [
        ReportListItem(
            id=r.id, code=r.code, material=r.material, ai_verdict=r.ai_verdict,
            ai_confidence=r.ai_confidence, final_verdict=r.final_verdict,
            status=r.status, created_at=r.created_at, bridge=r.bridge, user=r.user,
            photo_count=len(r.photos),
        )
        for r in rows
    ]
