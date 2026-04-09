import { useEffect, useState } from 'react'
import AppShell from '../components/AppShell'
import { api } from '../services/api'

type ModerationReport = {
  id: string
  targetType: 'IDEA' | 'COMMENT'
  reason: string
  details?: string | null
  status: 'OPEN' | 'RESOLVED'
  resolutionAction?: string | null
  reportedBy?: { displayName?: string; email?: string } | null
  ideaId?: { id?: string; title?: string; isAnonymous?: boolean; authorId?: { displayName?: string; email?: string } | null } | null
  commentId?: { id?: string; content?: string; isAnonymous?: boolean; authorId?: { displayName?: string; email?: string } | null } | null
  createdAt?: string
}

const ModerationQueueAdmin = () => {
  const [reports, setReports] = useState<ModerationReport[]>([])
  const [loadingReports, setLoadingReports] = useState(false)
  const [resolvingReportId, setResolvingReportId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const loadModerationReports = async () => {
    setLoadingReports(true)
    try {
      const res = await api.get<{ data: ModerationReport[] }>('/api/moderation/reports?status=OPEN&limit=100')
      setReports(Array.isArray(res?.data) ? res.data : [])
    } finally {
      setLoadingReports(false)
    }
  }

  useEffect(() => {
    void (async () => {
      setError(null)
      try {
        await loadModerationReports()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load moderation queue')
      }
    })()
  }, [])

  const resolveReport = (reportId: string, action: 'DISMISS' | 'DELETE_IDEA' | 'DELETE_COMMENT') => {
    void (async () => {
      setResolvingReportId(reportId)
      setError(null)
      try {
        await api.patch(`/api/moderation/reports/${reportId}/resolve`, { action })
        await loadModerationReports()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to resolve report')
      } finally {
        setResolvingReportId(null)
      }
    })()
  }

  return (
    <AppShell>
      <main className="mx-auto w-full max-w-6xl px-3 py-4 md:px-8 md:py-6">
        <header className="mb-5">
          <h1 className="text-4xl font-extrabold leading-tight text-[#243056]">Moderation Queue</h1>
          <p className="mt-1 text-sm text-[#6b7280]">Review open moderation reports and apply resolution actions.</p>
        </header>

        {error && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}

        <section className="rounded-2xl border border-[#e2e5ef] bg-white px-4 py-4 shadow-sm md:px-5 md:py-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xl font-bold text-[#2c355f]">Moderation Queue</h2>
            <button type="button" className="rounded-lg border bg-[#eef2ff] px-3 py-1.5 text-xs font-semibold text-primary" onClick={() => void loadModerationReports()}>Refresh</button>
          </div>
          {loadingReports ? <div className="text-sm text-[#6b7280]">Loading reports...</div> : null}
          <div className="space-y-2">
            {reports.length === 0 ? (
              <div className="rounded border bg-[#f9fafb] px-3 py-2 text-sm text-[#6b7280]">No open reports.</div>
            ) : reports.map((report) => {
              const targetAuthor = report.targetType === 'IDEA'
                ? report.ideaId?.authorId
                : report.commentId?.authorId
              return (
                <div key={report.id} className="rounded-xl border bg-[#fafbff] px-3 py-3">
                  <div className="text-xs text-[#6b7280]">
                    {report.targetType} • by {report.reportedBy?.displayName || report.reportedBy?.email || 'Unknown'} • {report.createdAt ? new Date(report.createdAt).toLocaleString() : '-'}
                  </div>
                  <p className="mt-1 text-sm"><span className="font-semibold">Reason:</span> {report.reason}</p>
                  {report.targetType === 'IDEA' ? (
                    <p className="text-sm"><span className="font-semibold">Idea:</span> {report.ideaId?.title || '(deleted)'}</p>
                  ) : (
                    <p className="text-sm"><span className="font-semibold">Comment:</span> {report.commentId?.content || '(deleted)'}</p>
                  )}
                  <p className="text-sm text-[#b45309]">
                    <span className="font-semibold">Real author identity:</span> {targetAuthor?.displayName || '-'} ({targetAuthor?.email || '-'})
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="rounded-lg border px-2 py-1 text-xs"
                      disabled={resolvingReportId === report.id}
                      onClick={() => resolveReport(report.id, 'DISMISS')}
                    >
                      Dismiss
                    </button>
                    {report.targetType === 'IDEA' ? (
                      <button
                        type="button"
                        className="rounded-lg border border-red-300 px-2 py-1 text-xs text-red-700"
                        disabled={resolvingReportId === report.id}
                        onClick={() => resolveReport(report.id, 'DELETE_IDEA')}
                      >
                        Delete idea
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="rounded-lg border border-red-300 px-2 py-1 text-xs text-red-700"
                        disabled={resolvingReportId === report.id}
                        onClick={() => resolveReport(report.id, 'DELETE_COMMENT')}
                      >
                        Delete comment
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      </main>
    </AppShell>
  )
}

export default ModerationQueueAdmin
