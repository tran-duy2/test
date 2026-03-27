import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import { clearAuthSession, getAuthUser } from '../utils/auth'
import ThemeToggle from '../components/ThemeToggle'

type DepartmentIdeaStat = {
  departmentId: string
  departmentCode: string
  departmentName: string
  ideasCount: number
}

type CategoryIdeaStat = {
  categoryId: string
  categoryName: string
  ideasCount: number
}

type TopIdea = {
  id: string
  title: string
  score: number
  upVotesCount: number
  downVotesCount: number
  viewCount: number
  authorName?: string | null
  departmentName?: string | null
}

type ActivityPoint = {
  date: string
  ideasCount: number
}

type UserContribution = {
  userId: string
  displayName: string
  email?: string | null
  role?: string | null
  departmentName?: string | null
  ideasCount: number
}

const AnalyticsDashboard = () => {
  const navigate = useNavigate()
  const user = getAuthUser()
  const canManageCategories = user?.role === 'QA_MANAGER'

  const [departmentStats, setDepartmentStats] = useState<DepartmentIdeaStat[]>([])
  const [categoryStats, setCategoryStats] = useState<CategoryIdeaStat[]>([])
  const [topIdeas, setTopIdeas] = useState<TopIdea[]>([])
  const [activity, setActivity] = useState<ActivityPoint[]>([])
  const [contributions, setContributions] = useState<UserContribution[]>([])
  const [selectedDays, setSelectedDays] = useState<7 | 14 | 30>(14)
  const [loading, setLoading] = useState(true)

  const downloadCsv = (filename: string, rows: Array<Record<string, string | number | null | undefined>>) => {
    const headers = rows.length > 0 ? Object.keys(rows[0]) : []
    const escapeCell = (value: string | number | null | undefined) => {
      const raw = value == null ? '' : String(value)
      if (raw.includes(',') || raw.includes('"') || raw.includes('\n')) {
        return `"${raw.replace(/"/g, '""')}"`
      }
      return raw
    }
    const lines = [headers.join(','), ...rows.map((row) => headers.map((header) => escapeCell(row[header])).join(','))]
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }

  useEffect(() => {
    void (async () => {
      setLoading(true)
      try {
        const [depRes, catRes, topRes, actRes, contribRes] = await Promise.all([
          api.get<{ data: DepartmentIdeaStat[] }>('/api/admin/org/departments/stats/ideas'),
          api.get<{ data: CategoryIdeaStat[] }>('/api/admin/org/departments/stats/categories'),
          api.get<{ data: TopIdea[] }>('/api/admin/org/departments/stats/top-ideas?limit=5'),
          api.get<{ data: ActivityPoint[] }>(`/api/admin/org/departments/stats/activity?days=${selectedDays}`),
          api.get<{ data: UserContribution[] }>('/api/admin/org/departments/stats/user-contributions?limit=8'),
        ])
        setDepartmentStats(Array.isArray(depRes?.data) ? depRes.data : [])
        setCategoryStats(Array.isArray(catRes?.data) ? catRes.data : [])
        setTopIdeas(Array.isArray(topRes?.data) ? topRes.data : [])
        setActivity(Array.isArray(actRes?.data) ? actRes.data : [])
        setContributions(Array.isArray(contribRes?.data) ? contribRes.data : [])
      } catch {
        setDepartmentStats([])
        setCategoryStats([])
        setTopIdeas([])
        setActivity([])
        setContributions([])
      } finally {
        setLoading(false)
      }
    })()
  }, [selectedDays])

  const totalIdeas = useMemo(() => departmentStats.reduce((sum, item) => sum + item.ideasCount, 0), [departmentStats])
  const topCategory = useMemo(() => {
    if (categoryStats.length === 0) return null
    return [...categoryStats].sort((a, b) => b.ideasCount - a.ideasCount)[0]
  }, [categoryStats])

  const depChartData = useMemo(() => {
    const top = [...departmentStats].sort((a, b) => b.ideasCount - a.ideasCount).slice(0, 6)
    const max = Math.max(1, ...top.map((item) => item.ideasCount))
    return top.map((item) => ({
      label: item.departmentCode || item.departmentName.slice(0, 3).toUpperCase(),
      value: Math.max(4, Math.round((item.ideasCount / max) * 100)),
      count: item.ideasCount,
    }))
  }, [departmentStats])

  const activityMax = Math.max(1, ...activity.map((item) => item.ideasCount))

  return (
    <div className="flex min-h-screen bg-[#f3f4fb] text-[#111318] font-display dark:bg-[#0b1220] dark:text-gray-100">
      <aside className="hidden w-64 flex-col justify-between border-r border-[#e2e5ef] bg-white px-4 py-5 dark:border-gray-700 dark:bg-[#111827] md:flex">
        <div className="space-y-6">
          <div className="flex items-center gap-3 px-1">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-white">
              <span className="material-symbols-outlined text-[22px]">insights</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[15px] font-bold leading-tight">UniIdeas</span>
              <span className="text-[11px] text-[#6b7280]">QA Manager Portal</span>
            </div>
          </div>

          <nav className="space-y-1 text-[13px]">
            <button className="flex w-full items-center gap-3 rounded-lg bg-primary/10 px-3 py-2 text-primary" onClick={() => navigate('/analytics')}>
              <span className="material-symbols-outlined text-[18px]">dashboard</span><span>Dashboard</span>
            </button>
            <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[#6b7280] hover:bg-[#f3f4f6]" onClick={() => navigate('/feed')}>
              <span className="material-symbols-outlined text-[18px]">lightbulb</span><span>Idea Feed</span>
            </button>
            {canManageCategories ? (
              <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[#6b7280] hover:bg-[#f3f4f6]" onClick={() => navigate('/categories')}>
                <span className="material-symbols-outlined text-[18px]">apartment</span><span>Categories</span>
              </button>
            ) : null}
            <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[#6b7280] hover:bg-[#f3f4f6]" onClick={() => navigate('/notifications')}>
              <span className="material-symbols-outlined text-[18px]">notifications</span><span>Notifications</span>
            </button>
          </nav>

          <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[13px] text-[#6b7280] hover:bg-[#f3f4f6]" onClick={() => { clearAuthSession(); navigate('/login') }}>
            <span className="material-symbols-outlined text-[18px]">settings</span><span>Logout</span>
          </button>
        </div>
        <div className="mt-4 rounded-xl bg-[#f9fafb] px-3 py-3 text-[12px]">
          <p className="text-[11px] font-semibold text-[#6b7280]">{user?.displayName || 'User'}</p>
          <p className="text-[11px] text-[#9ca3af]">{user?.role || 'STAFF'}</p>
        </div>
      </aside>

      <main className="flex flex-1 flex-col px-3 py-4 md:px-8 md:py-6">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
          <div>
          <h1 className="text-2xl font-bold leading-snug">Analytics Dashboard</h1>
          <p className="mt-1 text-[13px] text-[#6b7280] dark:text-gray-400">Department, category, top ideas, activity and user contributions.</p>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button className="rounded-lg border px-3 py-1 text-xs md:hidden" onClick={() => navigate('/feed')}>Feed</button>
            <button className="rounded-lg border px-3 py-1 text-xs md:hidden" onClick={() => { clearAuthSession(); navigate('/login') }}>Logout</button>
          </div>
        </div>

        {loading ? <div className="rounded-xl border bg-white p-4 text-sm text-[#6b7280]">Loading analytics...</div> : null}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-[#e2e5ef] bg-white px-4 py-4 shadow-sm">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#9ca3af]">Total Ideas</p>
            <p className="mt-2 text-2xl font-bold">{totalIdeas}</p>
          </div>
          <div className="rounded-xl border border-[#e2e5ef] bg-white px-4 py-4 shadow-sm">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#9ca3af]">Top Category</p>
            <p className="mt-2 text-[14px] font-semibold">{topCategory?.categoryName || '-'}</p>
            <p className="text-[11px] text-[#6b7280]">{topCategory ? `${topCategory.ideasCount} ideas` : ''}</p>
          </div>
          <div className="rounded-xl border border-[#e2e5ef] bg-white px-4 py-4 shadow-sm">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#9ca3af]">Contributors</p>
            <p className="mt-2 text-2xl font-bold">{contributions.length}</p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[2.1fr,1.2fr]">
          <section className="rounded-xl border border-[#e2e5ef] bg-white dark:border-gray-700 dark:bg-[#111827] px-5 py-4 shadow-sm">
            <h2 className="text-[13px] font-semibold">Ideas by Department</h2>
            <div className="mt-4 grid min-w-[420px] grid-cols-6 gap-2 overflow-x-auto pb-2 pt-4 text-center text-[11px] text-[#6b7280]">
              {depChartData.map((item) => (
                <div key={item.label} className="flex flex-col items-center gap-2">
                  <div className="flex h-40 w-8 items-end rounded-full bg-[#e5e7eb]">
                    <div className="mx-auto w-8 rounded-full bg-primary" style={{ height: `${item.value}%` }} />
                  </div>
                  <span title={`${item.count} ideas`}>{item.label}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-[#e2e5ef] bg-white dark:border-gray-700 dark:bg-[#111827] px-5 py-4 shadow-sm">
            <h2 className="text-[13px] font-semibold">Ideas by Category</h2>
            <div className="mt-3 space-y-2 text-[12px]">
              {categoryStats.length === 0 ? <p className="text-[#6b7280]">No data.</p> : categoryStats.slice(0, 8).map((item) => (
                <div key={item.categoryId} className="flex items-center justify-between rounded bg-[#f9fafb] px-2 py-1">
                  <span>{item.categoryName}</span>
                  <span className="font-semibold">{item.ideasCount}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
          <section className="rounded-xl border border-[#e2e5ef] bg-white dark:border-gray-700 dark:bg-[#111827] px-5 py-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-[13px] font-semibold">Top Ideas</h2>
              <button
                className="rounded border px-2 py-1 text-xs text-[#374151] hover:bg-[#f3f4f6]"
                onClick={() =>
                  downloadCsv(
                    'top-ideas.csv',
                    topIdeas.map((item) => ({
                      title: item.title,
                      score: item.score,
                      upVotesCount: item.upVotesCount,
                      downVotesCount: item.downVotesCount,
                      viewCount: item.viewCount,
                      authorName: item.authorName ?? '',
                      departmentName: item.departmentName ?? '',
                    }))
                  )
                }
              >
                Export CSV
              </button>
            </div>
            <div className="mt-3 space-y-2">
              {topIdeas.length === 0 ? <p className="text-sm text-[#6b7280]">No ideas yet.</p> : topIdeas.map((idea) => (
                <button key={idea.id} className="w-full rounded border bg-[#fafafa] px-3 py-2 text-left hover:bg-[#f3f4f6]" onClick={() => navigate(`/ideas/${idea.id}`)}>
                  <div className="text-sm font-semibold">{idea.title}</div>
                  <div className="text-xs text-[#6b7280]">{idea.authorName || 'Anonymous'} • {idea.departmentName || '-'} • score {idea.score}</div>
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-[#e2e5ef] bg-white dark:border-gray-700 dark:bg-[#111827] px-5 py-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[13px] font-semibold">Activity Chart</h2>
              <div className="flex items-center gap-1 rounded bg-[#f3f4f6] p-1 text-xs">
                {[7, 14, 30].map((days) => (
                  <button
                    key={days}
                    className={`rounded px-2 py-1 ${selectedDays === days ? 'bg-white text-primary shadow-sm' : 'text-[#6b7280]'}`}
                    onClick={() => setSelectedDays(days as 7 | 14 | 30)}
                  >
                    {days}d
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-3 flex h-44 items-end gap-1">
              {activity.map((point) => {
                const height = Math.max(6, Math.round((point.ideasCount / activityMax) * 100))
                return <div key={point.date} className="flex-1 rounded-t bg-primary/80" title={`${point.date}: ${point.ideasCount}`} style={{ height: `${height}%` }} />
              })}
            </div>
          </section>
        </div>

        <section className="mt-5 rounded-xl border border-[#e2e5ef] bg-white dark:border-gray-700 dark:bg-[#111827] px-5 py-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-[13px] font-semibold">User Contributions</h2>
            <button
              className="rounded border px-2 py-1 text-xs text-[#374151] hover:bg-[#f3f4f6]"
              onClick={() =>
                downloadCsv(
                  'user-contributions.csv',
                  contributions.map((item) => ({
                    displayName: item.displayName,
                    email: item.email ?? '',
                    role: item.role ?? '',
                    departmentName: item.departmentName ?? '',
                    ideasCount: item.ideasCount,
                  }))
                )
              }
            >
              Export CSV
            </button>
          </div>
          <div className="mt-3 divide-y">
            {contributions.length === 0 ? (
              <p className="py-2 text-sm text-[#6b7280]">No contribution data.</p>
            ) : contributions.map((item) => (
              <div key={item.userId} className="flex items-center justify-between py-2 text-sm">
                <div>
                  <p className="font-semibold">{item.displayName}</p>
                  <p className="text-xs text-[#6b7280]">{item.email || '-'} • {item.departmentName || '-'} • {item.role || '-'}</p>
                </div>
                <span className="rounded-full bg-[#eff6ff] px-2 py-0.5 text-xs font-semibold text-primary">{item.ideasCount} ideas</span>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}

export default AnalyticsDashboard
