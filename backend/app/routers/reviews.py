from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..deps import require_verified_engineer
from ..models import AuditLog, Report, ReportStatusHistory, Review, User
from ..schemas import ReportOut, ReviewIn

router = APIRouter(prefix="/api/reports", tags=["reviews"])


@router.post("/{report_id}/review", response_model=ReportOut, status_code=201)
def add_review(report_id: str, payload: ReviewIn, db: Session = Depends(get_db),
               engineer: User = Depends(require_verified_engineer)):
    report = db.get(Report, report_id)
    if not report:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Report not found")
    if any(r.engineer_id == engineer.id for r in report.reviews):
        raise HTTPException(status.HTTP_409_CONFLICT, "You already reviewed this report")

    db.add(Review(
        report_id=report.id,
        engineer_id=engineer.id,
        agrees_with_ai=payload.agrees_with_ai,
        severity=payload.severity,
        comment=payload.comment,
        recommended_action=payload.recommended_action,
    ))

    old = report.status
    report.final_verdict = report.ai_verdict if payload.agrees_with_ai else "Disputed"
    report.status = "verified" if payload.agrees_with_ai else "disputed"
    db.add(ReportStatusHistory(report_id=report.id, old_status=old,
                               new_status=report.status, changed_by=engineer.id,
                               note=f"Engineer review ({payload.severity})"))
    db.add(AuditLog(actor_id=engineer.id, action="review_create", target=report.code))
    db.commit()

    from .reports import _load
    return ReportOut.model_validate(_load(db, report.id))
