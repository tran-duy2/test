import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import { clearAuthSession, getAuthUser } from '../utils/auth'
import ThemeToggle from '../components/ThemeToggle'

type AcademicYear = {
  id: string
  name: string
  closureDate: string
  finalClosureDate: string
}

const DataExport = () => {
  const navigate = useNavigate()
  const authUser = getAuthUser()
  const [activeYear, setActiveYear] = useState<AcademicYear | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [downloading, setDownloading] = useState<'ideas' | 'comments' | 'users' | 'zip' | null>(null)

  useEffect(() => {
    void (async () => {
      setLoading(true)
      setError(null)
      try {
        const res = await api.get<{ data: AcademicYear }>('/api/governance/academic-years/active')
        setActiveYear(res?.data ?? null)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load academic year')
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  const exportEnabled = useMemo(() => {
    if (!activeYear?.finalClosureDate) return false
    return Date.now() > new Date(activeYear.finalClosureDate).getTime()
  }, [activeYear])

  const formatDate = (value?: string) => {
    if (!value) return '-'
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return '-'
    return date.toLocaleDateString()
  }

  const downloadFile = (kind: 'ideas' | 'comments' | 'users' | 'zip') => {
    if (!activeYear?.id) return

    void (async () => {
      setDownloading(kind)
      setError(null)
      try {
        const endpoint =
          kind === 'ideas'
            ? `/api/export/academic-years/${activeYear.id}/ideas.csv`
            : kind === 'comments'
              ? `/api/export/academic-years/${activeYear.id}/comments.csv`
              : kind === 'users'
                ? `/api/export/academic-years/${activeYear.id}/users.csv`
            : `/api/export/academic-years/${activeYear.id}/documents.zip`

        const token = localStorage.getItem('accessToken')
        const response = await fetch(endpoint, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        })
        if (!response.ok) {
          throw new Error(`Export failed (${response.status})`)
        }

        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download =
          kind === 'ideas'
            ? `ideas-${activeYear.name}.csv`
            : kind === 'comments'
              ? `comments-${activeYear.name}.csv`
              : kind === 'users'
                ? `users-${activeYear.name}.csv`
                : `documents-${activeYear.name}.zip`
        document.body.appendChild(link)
        link.click()
        link.remove()
        window.URL.revokeObjectURL(url)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to export')
      } finally {
        setDownloading(null)
      }
    })()
  }

  return (
    <div className="min-h-screen bg-[#f3f4fb] text-[#111318] font-display dark:bg-[#0b1220] dark:text-gray-100">
      <header className="flex flex-col items-start justify-between gap-3 border-b border-[#e2e5ef] bg-white px-4 py-3 dark:border-gray-700 dark:bg-[#111827] md:flex-row md:items-center md:px-10">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white">
            <span className="material-symbols-outlined text-[20px]">cloud_download</span>
          </div>
          <span className="text-[14px] font-bold">UniIdeas QA Portal</span>
        </div>
        <div className="flex w-full flex-wrap items-center gap-2 md:w-auto">
          <ThemeToggle />
          <button className="rounded-lg border px-3 py-1 text-xs" onClick={() => navigate('/feed')}>Feed</button>
          <button className="rounded-lg border px-3 py-1 text-xs" onClick={() => navigate('/analytics')}>Analytics</button>
          <button className="rounded-lg border px-3 py-1 text-xs" onClick={() => navigate('/categories')}>Categories</button>
          <button
            className="rounded-lg border px-3 py-1 text-xs"
            onClick={() => {
              clearAuthSession()
              navigate('/login')
            }}
          >
            Logout ({authUser?.displayName || 'User'})
          </button>
        </div>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-5 md:px-6 md:py-6">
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
              <span>STATUS: {exportEnabled ? 'EXPORT ENABLED' : 'WAITING FOR FINAL CLOSURE DATE'}</span>
            </div>
            <p className="text-[13px]">
              Active year: <span className="font-semibold">{activeYear?.name || '-'}</span> | Final closure:{' '}
              <span className="font-semibold">{formatDate(activeYear?.finalClosureDate)}</span>
            </p>
            <p className="mt-1 text-[12px] text-[#4b5563]">
              Exports are enabled only after the final closure date.
            </p>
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
              disabled={!exportEnabled || !activeYear || downloading !== null}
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
              disabled={!exportEnabled || !activeYear || downloading !== null}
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
              disabled={!exportEnabled || !activeYear || downloading !== null}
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
              disabled={!exportEnabled || !activeYear || downloading !== null}
              onClick={() => downloadFile('zip')}
              className="mt-4 flex h-10 w-full items-center justify-center rounded-lg border border-[#2563eb] bg-[#eef2ff] text-[13px] font-semibold text-[#2563eb] hover:bg-[#dbeafe] disabled:opacity-50"
            >
              <span className="material-symbols-outlined mr-1 text-[18px]">archive</span>
              {downloading === 'zip' ? 'Downloading...' : 'Download ZIP Archive'}
            </button>
          </div>
        </section>
      </main>
    </div>
  )
}

export default DataExport

