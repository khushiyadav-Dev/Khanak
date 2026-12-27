import { Link } from 'react-router-dom'
import VerdictBadge from './VerdictBadge'

const statusLabel = {
  submitted: 'Submitted',
  ai_screened: 'AI screened',
  under_review: 'Under review',
  verified: 'Verified',
  disputed: 'Disputed',
  repair_scheduled: 'Repair scheduled',
  repaired: 'Repaired',
  closed: 'Closed',
}

export default function ReportCard({ report }) {
  const verdict = report.final_verdict || report.ai_verdict
  return (
    <Link
      to={`/report/${report.id}`}
      className="block rounded-2xl border border-white/10 bg-panel p-4 transition hover:-translate-y-0.5 hover:border-white/20"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-widest text-amber">{report.code}</div>
          <div className="display text-xl leading-tight">{report.bridge?.name}</div>
          <div className="text-xs text-mute">{report.bridge?.area}, {report.bridge?.city}</div>
        </div>
        <VerdictBadge verdict={verdict} size="sm" />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-dim">
        <span className="rounded-full border border-white/10 px-2 py-0.5">{statusLabel[report.status] || report.status}</span>
        <span className="rounded-full border border-white/10 px-2 py-0.5">{report.material}</span>
        {report.photo_count ? <span className="text-mute">{report.photo_count} photos</span> : null}
        {report.ai_confidence != null && (
          <span className="text-mute">confidence {(report.ai_confidence * 100).toFixed(0)}%</span>
        )}
      </div>
    </Link>
  )
}
