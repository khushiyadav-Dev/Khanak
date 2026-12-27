from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from ..database import get_db
from ..deps import require_admin
from ..models import AuditLog, EngineerProfile, Report, User
from ..schemas import StatsOut, UserOut, VerificationDecision

router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.get("/verifications")
def pending_verifications(db: Session = Depends(get_db), admin: User = Depends(require_admin)):
    rows = db.scalars(
        select(EngineerProfile)
        .where(EngineerProfile.status == "pending")
        .options(selectinload(EngineerProfile.user))
        .order_by(EngineerProfile.created_at.asc())
    ).all()
    return [
        {
            "user_id": p.user_id,
            "name": p.user.name,
            "email": p.user.email,
            "degree": p.degree,
            "branch": p.branch,
            "college": p.college,
            "grad_year": p.grad_year,
            "certificate_url": p.certificate_url,
            "iei_no": p.iei_no,
            "linkedin": p.linkedin,
            "status": p.status,
            "created_at": p.created_at,
        }
        for p in rows
    ]


@router.post("/verifications/{user_id}", response_model=UserOut)
def decide(user_id: str, payload: VerificationDecision, db: Session = Depends(get_db),
           admin: User = Depends(require_admin)):
    profile = db.get(EngineerProfile, user_id)
    user = db.get(User, user_id)
    if not profile or not user:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Engineer application not found")

    if payload.action == "approve":
        profile.status = "approved"
        profile.reject_reason = None
        user.is_verified = True
    else:
        profile.status = "rejected"
        profile.reject_reason = payload.reason or "Documents not clear"
        user.is_verified = False

    db.add(AuditLog(actor_id=admin.id, action=f"engineer_{payload.action}",
                    target=user.email, meta=payload.reason))
    db.commit()
    db.refresh(user)
    return user


@router.get("/stats", response_model=StatsOut)
def stats(db: Session = Depends(get_db), admin: User = Depends(require_admin)):
    reports = db.scalar(select(func.count()).select_from(Report)) or 0
    users = db.scalar(select(func.count()).select_from(User)) or 0
    verified = db.scalar(
        select(func.count()).select_from(User).where(User.role == "engineer", User.is_verified.is_(True))
    ) or 0
    pending = db.scalar(
        select(func.count()).select_from(EngineerProfile).where(EngineerProfile.status == "pending")
    ) or 0

    by_verdict: dict[str, int] = {}
    for verdict, count in db.execute(
        select(Report.ai_verdict, func.count()).group_by(Report.ai_verdict)
    ).all():
        by_verdict[verdict or "none"] = count

    return StatsOut(reports=reports, verified_engineers=verified, pending_engineers=pending,
                    users=users, by_verdict=by_verdict)


@router.get("/users", response_model=list[UserOut])
def list_users(db: Session = Depends(get_db), admin: User = Depends(require_admin)):
    return db.scalars(select(User).order_by(User.created_at.desc()).limit(200)).all()
