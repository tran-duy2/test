import { useEffect, useMemo, useState } from 'react'
import { api } from '../services/api'
import AppShell from '../components/AppShell'
import { getAuthUser } from '../utils/auth'

type AcademicYear = {
  id: string
  name: string
  closureDate: string
  finalClosureDate: string
}

type AcademicYearOption = {
  id: string
  name: string
  isActive?: boolean
  closureDate?: string
}

type FeedFiltersResponse = {
  data?: {
    academicYears?: AcademicYearOption[]
  }
}

const DataExport = () => {
  const authUser = getAuthUser()
  const isAdmin = authUser?.role === 'ADMIN'
  const [activeYear, setActiveYear] = useState<AcademicYear | null>(null)
  const [academicYears, setAcademicYears] = useState<AcademicYearOption[]>([])
  const [selectedAcademicYearId, setSelectedAcademicYearId] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [downloading, setDownloading] = useState<'ideas' | 'comments' | 'users' | 'zip' | null>(null)

  useEffect(() => {
    void (async () => {
      setLoading(true)
      setError(null)
      try {
        const [activeYearRes, filterRes] = await Promise.all([
          api.get<{ data: AcademicYear }>('/api/governance/academic-years/active'),
          api.get<FeedFiltersResponse>('/api/ideas/filters'),
        ])
        const fetchedActiveYear = activeYearRes?.data ?? null
        const fetchedAcademicYears = Array.isArray(filterRes?.data?.academicYears) ? filterRes.data.academicYears : []
        setActiveYear(fetchedActiveYear)
        setAcademicYears(fetchedAcademicYears)

        const defaultAcademicYearId = fetchedActiveYear?.id || fetchedAcademicYears[0]?.id || ''
        setSelectedAcademicYearId(defaultAcademicYearId)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load academic year')
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  const exportEnabled = useMemo(() => {
    if (!selectedAcademicYearId) return false
    if (isAdmin) return true
    if (selectedAcademicYearId !== activeYear?.id) return true
    if (!activeYear?.finalClosureDate) return false
    return Date.now() > new Date(activeYear.finalClosureDate).getTime()
  }, [activeYear, isAdmin, selectedAcademicYearId])

  const selectedAcademicYear = useMemo(() => {
    return academicYears.find((item) => item.id === selectedAcademicYearId) ?? null
  }, [academicYears, selectedAcademicYearId])

  const formatDate = (value?: string) => {
    if (!value) return '-'
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return '-'
    return date.toLocaleDateString()
  }

  const downloadFile = (kind: 'ideas' | 'comments' | 'users' | 'zip') => {
    if (!selectedAcademicYearId) return

    void (async () => {
      setDownloading(kind)
      setError(null)
      try {
        const endpoint =
          kind === 'ideas'
            ? `/api/export/academic-years/${selectedAcademicYearId}/ideas.csv`
            : kind === 'comments'
              ? `/api/export/academic-years/${selectedAcademicYearId}/comments.csv`
            : kind === 'users'
                ? `/api/export/academic-years/${selectedAcademicYearId}/users.csv`
                : `/api/export/academic-years/${selectedAcademicYearId}/documents.zip`

        const selectedAcademicYearName = selectedAcademicYear?.name || selectedAcademicYearId
        const fallbackFilename =
          kind === 'ideas'
            ? `ideas-${selectedAcademicYearName}.csv`
            : kind === 'comments'
              ? `comments-${selectedAcademicYearName}.csv`
              : kind === 'users'
                ? `users-${selectedAcademicYearName}.csv`
                : `documents-${selectedAcademicYearName}.zip`

        await api.downloadFile(endpoint, fallbackFilename)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to export')
      } finally {
        setDownloading(null)
      }
    })()
  }

  return (
    <AppShell>
      <main className="mx-auto flex max-w-5xl flex-col gap-6 px-3 py-4 md:px-6 md:py-6">
        <header>
          <h1 className="text-2xl font-bold leading-snug">Data Export &amp; Reporting</h1>
          <p className="mt-1 text-[13px] text-[#6b7280] dark:text-gray-400">
            Manage data extraction and review system closure status.
          </p>
        </header>

        <section
          className={`flex flex-col gap-4 rounded-xl border px-4 py-4 shadow-sm md:flex-row md:items-center md:justify-between md:px-6 ${
            exportEnabled ? 'border-[#d1fae5] bg-[#ecfdf3]' : 'border-[#fde68a] bg-[#fffbeb]'
          }`}
        >
          <div>
            <div className="mb-2 flex items-center gap-2 text-[12px] font-semibold">
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-full ${
                  exportEnabled ? 'bg-[#bbf7d0] text-[#16a34a]' : 'bg-[#fde68a] text-[#b45309]'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">{exportEnabled ? 'check' : 'schedule'}</span>
              </span>
              <span>
                STATUS:{' '}
                {exportEnabled
                  ? isAdmin
                    ? 'EXPORT ENABLED (ADMIN OVERRIDE)'
                    : 'EXPORT ENABLED'
                  : 'WAITING FOR FINAL CLOSURE DATE'}
              </span>
            </div>
            <p className="text-[13px]">
              Active year: <span className="font-semibold">{activeYear?.name || '-'}</span> | Final closure:{' '}
              <span className="font-semibold">{formatDate(activeYear?.finalClosureDate)}</span>
            </p>
            <p className="mt-1 text-[12px] text-[#4b5563]">
              {isAdmin
                ? 'Admin can export immediately without waiting for the final closure date.'
                : 'For the selected active year, export is available only after the final closure date. Other years are validated by backend rules.'}
            </p>
          </div>
          <div className="w-full md:w-[320px]">
            <label htmlFor="export-academic-year" className="mb-1 block text-[12px] font-semibold text-[#334155]">
              Academic year
            </label>
            <select
              id="export-academic-year"
              className="h-10 w-full rounded-lg border border-[#d1d5db] bg-white px-3 text-sm text-[#111318]"
              value={selectedAcademicYearId}
              onChange={(e) => setSelectedAcademicYearId(e.target.value)}
              disabled={loading || downloading !== null}
            >
              <option value="">Select academic year</option>
              {academicYears.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                  {item.isActive ? ' (Active)' : ''}
                </option>
              ))}
            </select>
          </div>
        </section>

        {loading && <div className="text-sm text-[#6b7280]">Loading export configuration...</div>}
        {error && <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}

        <section className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-[#e2e5ef] bg-white px-4 py-4 shadow-sm dark:border-gray-700 dark:bg-[#111827] md:px-6 md:py-5">
            <h3 className="text-[15px] font-semibold">Idea Database</h3>
            <p className="mt-1 text-[13px] text-[#4b5563]">
              Export all ideas in CSV format for transfer and audit.
            </p>
            <button
              disabled={!exportEnabled || !selectedAcademicYearId || downloading !== null}
              onClick={() => downloadFile('ideas')}
              className="mt-4 flex h-10 w-full items-center justify-center rounded-lg bg-primary text-[13px] font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50"
            >
              <span className="material-symbols-outlined mr-1 text-[18px]">download</span>
              {downloading === 'ideas' ? 'Exporting...' : 'Export Ideas CSV'}
            </button>
          </div>

          <div className="rounded-xl border border-[#e2e5ef] bg-white px-4 py-4 shadow-sm dark:border-gray-700 dark:bg-[#111827] md:px-6 md:py-5">
            <h3 className="text-[15px] font-semibold">Comments Database</h3>
            <p className="mt-1 text-[13px] text-[#4b5563]">
              Export all comments in CSV format after final closure date.
            </p>
            <button
              disabled={!exportEnabled || !selectedAcademicYearId || downloading !== null}
              onClick={() => downloadFile('comments')}
              className="mt-4 flex h-10 w-full items-center justify-center rounded-lg bg-primary text-[13px] font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50"
            >
              <span className="material-symbols-outlined mr-1 text-[18px]">comment</span>
              {downloading === 'comments' ? 'Exporting...' : 'Export Comments CSV'}
            </button>
          </div>

          <div className="rounded-xl border border-[#e2e5ef] bg-white px-4 py-4 shadow-sm dark:border-gray-700 dark:bg-[#111827] md:px-6 md:py-5">
            <h3 className="text-[15px] font-semibold">Users Database</h3>
            <p className="mt-1 text-[13px] text-[#4b5563]">
              Export all users (staff accounts) in CSV format.
            </p>
            <button
              disabled={!exportEnabled || !selectedAcademicYearId || downloading !== null}
              onClick={() => downloadFile('users')}
              className="mt-4 flex h-10 w-full items-center justify-center rounded-lg bg-primary text-[13px] font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50"
            >
              <span className="material-symbols-outlined mr-1 text-[18px]">group</span>
              {downloading === 'users' ? 'Exporting...' : 'Export Users CSV'}
            </button>
          </div>

          <div className="rounded-xl border border-[#e2e5ef] bg-white px-4 py-4 shadow-sm dark:border-gray-700 dark:bg-[#111827] md:px-6 md:py-5">
            <h3 className="text-[15px] font-semibold">Document Archive</h3>
            <p className="mt-1 text-[13px] text-[#4b5563]">
              Download all uploaded attachments in ZIP format.
            </p>
            <button
              disabled={!exportEnabled || !selectedAcademicYearId || downloading !== null}
              onClick={() => downloadFile('zip')}
              className="mt-4 flex h-10 w-full items-center justify-center rounded-lg border border-[#2563eb] bg-[#eef2ff] text-[13px] font-semibold text-[#2563eb] hover:bg-[#dbeafe] disabled:opacity-50"
            >
              <span className="material-symbols-outlined mr-1 text-[18px]">archive</span>
              {downloading === 'zip' ? 'Downloading...' : 'Download ZIP Archive'}
            </button>
          </div>
        </section>
      </main>
    </AppShell>
  )
}

export default DataExport
