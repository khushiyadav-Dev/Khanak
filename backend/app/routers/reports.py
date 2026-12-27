import random
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from ..database import get_db
from ..deps import get_current_user, require_verified_engineer
from ..models import (
    AuditLog, Bridge, Report, ReportAudio, ReportPhoto, ReportStatusHistory, Review, User,
)
from ..schemas import (
    PhotoIn, ReportCreateIn, ReportListItem, ReportOut, StatusChangeIn,
)
from ..services.media import accept_media_url

router = APIRouter(prefix="/api/reports", tags=["reports"])

STATUSES = {"submitted", "ai_screened", "under_review", "verified",
            "disputed", "repair_scheduled", "repaired", "closed"}


def _next_code(db: Session) -> str:
    count = db.scalar(select(func.count()).select_from(Report)) or 0
    return f"K-{1040 + count + 1}"


def _load(db: Session, report_id: str) -> Report:
    report = db.scalar(
        select(Report)
        .where(Report.id == report_id)
        .options(
            selectinload(Report.bridge),
            selectinload(Report.user),
            selectinload(Report.photos),
            selectinload(Report.audio),
            selectinload(Report.reviews),
            selectinload(Report.history),
        )
    )
    if not report:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Report not found")
    return report


def _list_item(r: Report) -> ReportListItem:
    return ReportListItem(
        id=r.id, code=r.code, material=r.material,
        ai_verdict=r.ai_verdict, ai_confidence=r.ai_confidence,
        final_verdict=r.final_verdict, status=r.status, created_at=r.created_at,
        bridge=r.bridge, user=r.user, photo_count=len(r.photos),
    )


@router.post("", response_model=ReportOut, status_code=201)
def create_report(payload: ReportCreateIn, db: Session = Depends(get_db),
                  user: User = Depends(get_current_user)):
    bridge = Bridge(
        name=payload.bridge_name.strip(),
        city=payload.city.strip(),
        area=payload.area.strip(),
        lat=payload.lat, lng=payload.lng,
        material=payload.material,
        created_by=user.id,
    )
    db.add(bridge)
    db.flush()

    ai_verdict = ai_conf = None
    if payload.audio:
        # consensus across taps: majority verdict + average confidence
        counts: dict[str, int] = {}
        for a in payload.audio:
            counts[a.verdict] = counts.get(a.verdict, 0) + 1
        ai_verdict = max(counts, key=counts.get)
        ai_conf = round(sum(a.confidence for a in payload.audio) / len(payload.audio), 3)

    report = Report(
        code=_next_code(db),
        bridge_id=bridge.id,
        user_id=user.id,
        material=payload.material,
        problem_text=payload.problem_text,
        ai_verdict=ai_verdict,
        ai_confidence=ai_conf,
        status="ai_screened" if ai_verdict else "submitted",
    )
    db.add(report)
    db.flush()

    for i, a in enumerate(payload.audio):
        db.add(ReportAudio(report_id=report.id, url=a.url, verdict=a.verdict,
                           confidence=a.confidence, duration=a.duration))

    db.add(ReportStatusHistory(report_id=report.id, old_status=None,
                               new_status=report.status, changed_by=user.id,
                               note="Report created"))
    db.add(AuditLog(actor_id=user.id, action="report_create", target=report.code))
    db.commit()

    return ReportOut.model_validate(_load(db, report.id))


@router.get("", response_model=list[ReportListItem])
def list_reports(
    status_filter: str | None = Query(default=None, alias="status"),
    material: str | None = None,
    area: str | None = None,
    limit: int = Query(default=50, ge=1, le=200),
    db: Session = Depends(get_db),
):
    stmt = (
        select(Report)
        .options(selectinload(Report.bridge), selectinload(Report.user),
                 selectinload(Report.photos))
        .order_by(Report.created_at.desc())
        .limit(limit)
    )
    if status_filter:
        stmt = stmt.where(Report.status == status_filter)
    if material:
        stmt = stmt.where(Report.material == material)

    rows = db.scalars(stmt).all()
    if area:
        needle = area.lower()
        rows = [r for r in rows if needle in r.bridge.area.lower()]
    return [_list_item(r) for r in rows]


@router.get("/{report_id}", response_model=ReportOut)
def get_report(report_id: str, db: Session = Depends(get_db)):
    return ReportOut.model_validate(_load(db, report_id))


@router.post("/{report_id}/photos", response_model=ReportOut, status_code=201)
def add_photo(report_id: str, payload: PhotoIn, db: Session = Depends(get_db),
              user: User = Depends(get_current_user)):
    report = _load(db, report_id)
    if report.user_id != user.id and user.role != "admin":
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Only the report owner can add photos")
    if len(report.photos) >= 6:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Maximum 6 photos per report")
    try:
        url = accept_media_url(payload.url)
    except ValueError as exc:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, str(exc))

    db.add(ReportPhoto(report_id=report.id, url=url, caption=payload.caption,
                       sort_order=len(report.photos)))
    db.commit()
    return ReportOut.model_validate(_load(db, report.id))


@router.patch("/{report_id}/status", response_model=ReportOut)
def change_status(report_id: str, payload: StatusChangeIn, db: Session = Depends(get_db),
                  user: User = Depends(get_current_user)):
    if user.role not in ("engineer", "admin"):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Only engineers and admins can change status")
    if payload.status not in STATUSES:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Unknown status")

    report = _load(db, report_id)
    old = report.status
    report.status = payload.status
    report.updated_at = datetime.now(timezone.utc)
    db.add(ReportStatusHistory(report_id=report.id, old_status=old,
                               new_status=payload.status, changed_by=user.id,
                               note=payload.note))
    db.add(AuditLog(actor_id=user.id, action="status_change", target=report.code,
                    meta=f"{old} -> {payload.status}"))
    db.commit()
    return ReportOut.model_validate(_load(db, report.id))
