import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import AppShell from '../components/AppShell'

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

  const [departmentStats, setDepartmentStats] = useState<DepartmentIdeaStat[]>([])
  const [categoryStats, setCategoryStats] = useState<CategoryIdeaStat[]>([])
  const [topIdeas, setTopIdeas] = useState<TopIdea[]>([])
  const [activity, setActivity] = useState<ActivityPoint[]>([])
  const [contributions, setContributions] = useState<UserContribution[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedDays, setSelectedDays] = useState<7 | 14 | 30>(14)
  const [loading, setLoading] = useState(true)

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
  const normalizedSearch = searchQuery.trim().toLowerCase()
  const filteredDepartmentStats = useMemo(() => {
    if (!normalizedSearch) return departmentStats
    return departmentStats.filter((item) =>
      `${item.departmentName} ${item.departmentCode}`.toLowerCase().includes(normalizedSearch)
    )
  }, [departmentStats, normalizedSearch])
  const filteredCategoryStats = useMemo(() => {
    if (!normalizedSearch) return categoryStats
    return categoryStats.filter((item) => item.categoryName.toLowerCase().includes(normalizedSearch))
  }, [categoryStats, normalizedSearch])
  const filteredTopIdeas = useMemo(() => {
    if (!normalizedSearch) return topIdeas
    return topIdeas.filter((item) =>
      `${item.title} ${item.authorName || ''} ${item.departmentName || ''}`.toLowerCase().includes(normalizedSearch)
    )
  }, [topIdeas, normalizedSearch])
  const filteredContributions = useMemo(() => {
    if (!normalizedSearch) return contributions
    return contributions.filter((item) =>
      `${item.displayName} ${item.email || ''} ${item.departmentName || ''} ${item.role || ''}`
        .toLowerCase()
        .includes(normalizedSearch)
    )
  }, [contributions, normalizedSearch])
  const topCategory = useMemo(() => {
    if (filteredCategoryStats.length === 0) return null
    return [...filteredCategoryStats].sort((a, b) => b.ideasCount - a.ideasCount)[0]
  }, [filteredCategoryStats])

  const depChartData = useMemo(() => {
    const top = [...filteredDepartmentStats].sort((a, b) => b.ideasCount - a.ideasCount).slice(0, 6)
    const max = Math.max(1, ...top.map((item) => item.ideasCount))
    return top.map((item) => ({
      label: item.departmentCode || item.departmentName.slice(0, 3).toUpperCase(),
      value: Math.max(4, Math.round((item.ideasCount / max) * 100)),
      count: item.ideasCount,
    }))
  }, [filteredDepartmentStats])

  const activityMax = Math.max(1, ...activity.map((item) => item.ideasCount))
  const areaPath = useMemo(() => {
    if (activity.length === 0) return ''
    const width = 1000
    const height = 340
    const step = activity.length > 1 ? width / (activity.length - 1) : width
    const points = activity.map((point, index) => {
      const x = index * step
      const y = height - (point.ideasCount / activityMax) * (height - 26)
      return { x, y }
    })
    if (points.length === 1) {
      const p = points[0]
      return `M ${p.x} ${p.y} L ${width} ${p.y}`
    }
    let d = `M ${points[0].x} ${points[0].y}`
    for (let i = 1; i < points.length; i += 1) {
      const prev = points[i - 1]
      const current = points[i]
      const cx = (prev.x + current.x) / 2
      d += ` C ${cx} ${prev.y}, ${cx} ${current.y}, ${current.x} ${current.y}`
    }
    return d
  }, [activity, activityMax])

  return (
    <AppShell>
      <main className="mx-auto w-full max-w-[1320px] px-3 py-4 md:px-5 md:py-5">
        <div className="mb-4 flex items-center justify-between rounded-2xl bg-transparent">
          <div className="flex h-10 w-[360px] max-w-[45vw] items-center gap-2 rounded-full bg-[#ececff] px-4">
            <span className="material-symbols-outlined text-[#6b7280]">search</span>
            <input
              placeholder="Search analytics, ideas, or users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full border-0 bg-transparent text-xs outline-none ring-0 placeholder:text-[#9ca3af] focus:border-0 focus:outline-none focus:ring-0"
            />
          </div>
          <div />
        </div>

        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold leading-tight">Analytics Dashboard</h1>
            <p className="mt-1 max-w-3xl text-xs text-[#485580]">
              Comprehensive overview of innovation performance across departments, top categories, and contributor activity for the current quarter.
            </p>
          </div>
          <div className="rounded-2xl bg-[#dfe3fb] p-1 text-xs">
            {[7, 14, 30].map((days) => (
              <button
                key={days}
                type="button"
                className={`rounded-xl px-4 py-2 font-semibold ${selectedDays === days ? 'bg-white text-primary shadow-sm' : 'text-[#5b6392]'}`}
                onClick={() => setSelectedDays(days as 7 | 14 | 30)}
              >
                {days}d
              </button>
            ))}
            <span className="px-4 py-2 font-semibold text-[#5b6392]">All</span>
          </div>
        </div>

        {loading ? <div className="mt-4 rounded-xl border border-[#e2e5ef] bg-white p-4 text-sm text-[#6b7280]">Loading analytics...</div> : null}

        <section className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-3">
          <article className="rounded-2xl bg-white p-3.5 shadow-sm">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#7a86a8]">Total Ideas</p>
            <p className="mt-2 text-2xl font-extrabold leading-none">{totalIdeas}</p>
            <div className="mt-3 inline-flex rounded-full bg-[#e3f6ec] px-2.5 py-1 text-xs font-bold text-[#059669]">+12%</div>
          </article>
          <article className="rounded-2xl bg-white p-3.5 shadow-sm">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#7a86a8]">Top Category</p>
            <p className="mt-2 text-xl font-extrabold leading-none">{topCategory?.categoryName || '-'}</p>
            <p className="mt-1 text-sm font-semibold text-primary">{topCategory ? `${topCategory.ideasCount} ideas submitted` : ''}</p>
          </article>
          <article className="rounded-2xl bg-white p-3.5 shadow-sm">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#7a86a8]">Total Contributors</p>
            <p className="mt-2 text-2xl font-extrabold leading-none">{filteredContributions.length}</p>
          </article>
        </section>

        <section className="mt-4 rounded-2xl bg-white p-3.5 shadow-sm">
          <h2 className="text-lg font-bold">Activity Over Time</h2>
          <p className="text-sm text-[#617090]">Daily idea submission volume</p>
          <div className="mt-3 h-[200px] w-full overflow-hidden rounded-xl bg-[#f8f9ff] p-2">
            <svg viewBox="0 0 1000 360" className="h-full w-full">
              <defs>
                <linearGradient id="fillBlue" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#1d4ed8" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0.04" />
                </linearGradient>
              </defs>
              {[60, 130, 200, 270, 340].map((y) => (
                <line key={y} x1="0" y1={y} x2="1000" y2={y} stroke="#e7eaf6" strokeWidth="1" />
              ))}
              {areaPath ? <path d={`${areaPath} L 1000 360 L 0 360 Z`} fill="url(#fillBlue)" /> : null}
              {areaPath ? <path d={areaPath} fill="none" stroke="#1950d1" strokeWidth="5" /> : null}
            </svg>
          </div>
        </section>

        <section className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
          <article className="rounded-2xl bg-white p-3.5 shadow-sm">
            <h2 className="text-lg font-bold">Ideas by Department</h2>
            <div className="mt-4 space-y-3">
              {depChartData.length === 0 ? <p className="text-[#6b7280]">No data.</p> : depChartData.map((item) => (
                <div key={item.label}>
                  <div className="mb-1 flex items-center justify-between text-sm font-semibold">
                    <span>{item.label}</span>
                    <span>{item.count} ideas</span>
                  </div>
                  <div className="h-3 rounded-full bg-[#dde3fb]">
                    <div className="h-3 rounded-full bg-primary" style={{ width: `${item.value}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </article>
          <article className="rounded-2xl bg-white p-3.5 shadow-sm">
            <h2 className="text-lg font-bold">Innovation Categories</h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {filteredCategoryStats.slice(0, 4).map((item) => (
                <div key={item.categoryId} className="rounded-2xl bg-[#ececff] p-3">
                  <p className="text-xs font-bold">{item.categoryName}</p>
                  <p className="text-sm text-[#566188]">{item.ideasCount} ideas</p>
                </div>
              ))}
            </div>
          </article>
        </section>

        <section className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
          <article className="rounded-2xl bg-white p-3.5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-bold">Top Ideas</h2>
            </div>
            <div className="space-y-2">
              {filteredTopIdeas.length === 0 ? <p className="text-sm text-[#6b7280]">No ideas yet.</p> : filteredTopIdeas.map((idea) => (
                <button key={idea.id} className="w-full rounded-xl border border-[#e6e9f3] bg-[#fafbff] px-3 py-2 text-left hover:bg-[#f3f4f6]" onClick={() => navigate(`/ideas/${idea.id}`)}>
                  <div className="text-xs font-semibold">{idea.title}</div>
                  <div className="text-xs text-[#6b7280]">{idea.authorName || 'Anonymous'} • {idea.departmentName || '-'} • score {idea.score}</div>
                </button>
              ))}
            </div>
          </article>

          <article className="rounded-2xl bg-white p-3.5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-bold">User Contributions</h2>
              <span className="rounded-full bg-[#ecf1ff] px-3 py-1 text-sm font-semibold text-primary">{filteredContributions.length} users</span>
            </div>
            <div className="space-y-3">
              {filteredContributions.slice(0, 6).map((item) => (
                <div key={item.userId} className="rounded-xl bg-[#f7f9ff] px-3 py-2">
                  <p className="text-xs font-semibold">{item.displayName}</p>
                  <p className="text-sm text-[#6b7280]">{item.departmentName || '-'} • {item.ideasCount} ideas</p>
                </div>
              ))}
            </div>
          </article>
        </section>

        <section className="mt-4 rounded-2xl bg-white p-3.5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">Export Data</h2>
            <button
              className="rounded-lg border border-[#d7dcec] px-3 py-1 text-sm text-[#374151] hover:bg-[#f3f4f6]"
              onClick={() => navigate('/reports/export')}
            >
              Open Export Center
            </button>
          </div>
          <p className="mt-2 text-sm text-[#6b7280]">System exports are handled by backend APIs at the Export Center.</p>
        </section>
      </main>
    </AppShell>
  )
}

export default AnalyticsDashboard
