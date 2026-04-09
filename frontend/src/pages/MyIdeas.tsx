import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import AppShell from '../components/AppShell'
import { api } from '../services/api'

type IdeaItem = {
  id: string
  title: string
  description: string
  category?: { name?: string } | null
  categories?: Array<{ id?: string; name?: string }> | null
  academicYear?: { id?: string; name?: string } | null
  createdAt?: string
  viewCount?: number
  uniqueViewCount?: number
  author?: { displayName?: string } | null
}

type ApiListResponse<T> = {
  data: T[]
  meta?: { page?: number; totalPages?: number; total?: number; limit?: number }
}

type FeedFiltersResponse = {
  data?: {
    categories?: Array<{ id: string; name: string }>
    departments?: Array<{ id: string; code?: string; name: string; isActive?: boolean }>
    academicYears?: Array<{ id: string; name: string; isActive?: boolean; closureDate?: string }>
    defaultAcademicYearId?: string | null
  }
}

const MyIdeas = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const parseInitialPage = () => {
    const raw = Number(searchParams.get('page') || '1')
    return Number.isInteger(raw) && raw > 0 ? raw : 1
  }

  const [page, setPage] = useState(parseInitialPage)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [ideas, setIdeas] = useState<IdeaItem[]>([])
  const [totalPages, setTotalPages] = useState(1)
  const [categories, setCategories] = useState<Array<{ id: string; name: string }>>([])
  const [departments, setDepartments] = useState<Array<{ id: string; code?: string; name: string; isActive?: boolean }>>([])
  const [academicYears, setAcademicYears] = useState<Array<{ id: string; name: string; isActive?: boolean; closureDate?: string }>>([])
  const [defaultAcademicYearId, setDefaultAcademicYearId] = useState('')
  const [selectedCategoryId, setSelectedCategoryId] = useState(searchParams.get('categoryId') || '')
  const [selectedDepartmentId, setSelectedDepartmentId] = useState(searchParams.get('departmentId') || '')
  const [selectedAcademicYearId, setSelectedAcademicYearId] = useState(searchParams.get('academicYearId') || '')
  const [fromDate, setFromDate] = useState(searchParams.get('fromDate') || '')
  const [toDate, setToDate] = useState(searchParams.get('toDate') || '')
  const [searchText, setSearchText] = useState('')
  const [isFilterReady, setIsFilterReady] = useState(false)
  const navigate = useNavigate()

  const getCategoryText = (idea: IdeaItem) => {
    const names = Array.isArray(idea.categories) ? idea.categories.map((item) => item?.name).filter(Boolean) : []
    if (names.length > 0) return names.join(', ')
    return idea.category?.name || 'Uncategorized'
  }

  const loadIdeas = async (targetPage: number) => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams()
      params.set('page', String(targetPage))
      params.set('limit', '5')
      if (selectedCategoryId) params.set('categoryId', selectedCategoryId)
      if (selectedDepartmentId) params.set('departmentId', selectedDepartmentId)
      if (selectedAcademicYearId) params.set('academicYearId', selectedAcademicYearId)
      if (fromDate) params.set('fromDate', fromDate)
      if (toDate) params.set('toDate', toDate)
      const res = await api.get<ApiListResponse<IdeaItem>>(`/api/ideas/mine?${params.toString()}`)
      setIdeas(Array.isArray(res?.data) ? res.data : [])
      setTotalPages(Math.max(1, Number(res?.meta?.totalPages ?? 1)))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load my ideas')
      setIdeas([])
      setTotalPages(1)
    } finally {
      setLoading(false)
    }
  }

  const loadFilterOptions = async () => {
    try {
      const res = await api.get<FeedFiltersResponse>('/api/ideas/filters')
      setCategories(Array.isArray(res?.data?.categories) ? res.data.categories : [])
      const departmentOptions = Array.isArray(res?.data?.departments) ? res.data.departments : []
      setDepartments(departmentOptions.filter((item) => item?.isActive !== false))
      const academicYearOptions = Array.isArray(res?.data?.academicYears) ? res.data.academicYears : []
      setAcademicYears(academicYearOptions)
      const fallbackAcademicYearId = res?.data?.defaultAcademicYearId || academicYearOptions[0]?.id || ''
      setDefaultAcademicYearId(fallbackAcademicYearId)
      if (!selectedAcademicYearId && fallbackAcademicYearId) {
        setSelectedAcademicYearId(fallbackAcademicYearId)
      }
    } catch {
      setCategories([])
      setDepartments([])
      setAcademicYears([])
      setDefaultAcademicYearId('')
    } finally {
      setIsFilterReady(true)
    }
  }

  useEffect(() => {
    if (!isFilterReady) return
    void loadIdeas(page)
  }, [page, selectedCategoryId, selectedDepartmentId, selectedAcademicYearId, fromDate, toDate, isFilterReady])

  useEffect(() => {
    const params = new URLSearchParams()
    params.set('page', String(page))
    if (selectedCategoryId) params.set('categoryId', selectedCategoryId)
    if (selectedDepartmentId) params.set('departmentId', selectedDepartmentId)
    if (selectedAcademicYearId) params.set('academicYearId', selectedAcademicYearId)
    if (fromDate) params.set('fromDate', fromDate)
    if (toDate) params.set('toDate', toDate)
    setSearchParams(params, { replace: true })
  }, [page, selectedCategoryId, selectedDepartmentId, selectedAcademicYearId, fromDate, toDate, setSearchParams])

  useEffect(() => {
    void loadFilterOptions()
  }, [])

  const openIdeaDetail = (ideaId: string) => {
    navigate(`/ideas/${ideaId}`)
  }

  const editIdea = (idea: IdeaItem) => {
    void (async () => {
      const nextTitle = window.prompt('New title', idea.title)
      if (!nextTitle || !nextTitle.trim()) return
      const nextDescription = window.prompt('New description', idea.description)
      if (!nextDescription || !nextDescription.trim()) return
      try {
        await api.put(`/api/ideas/${idea.id}`, {
          title: nextTitle.trim(),
          description: nextDescription.trim(),
        })
        await loadIdeas(page)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update idea')
      }
    })()
  }

  const filteredIdeas = ideas.filter((idea) => {
    if (!searchText.trim()) return true
    const keyword = searchText.trim().toLowerCase()
    return idea.title.toLowerCase().includes(keyword) || idea.description.toLowerCase().includes(keyword)
  })

  const selectedAcademicYear = academicYears.find((item) => item.id === selectedAcademicYearId) || null

  const paginationItems = (() => {
    if (totalPages <= 1) return [1]
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_unused, index) => index + 1)
    }

    const items: Array<number | 'ellipsis'> = [1]
    const start = Math.max(2, page - 1)
    const end = Math.min(totalPages - 1, page + 1)

    if (start > 2) items.push('ellipsis')
    for (let value = start; value <= end; value += 1) {
      items.push(value)
    }
    if (end < totalPages - 1) items.push('ellipsis')
    items.push(totalPages)
    return items
  })()

  return (
    <AppShell>
      <div className="mx-auto max-w-[1280px] p-6 md:p-10">
        <div className="mb-5 flex items-center justify-end gap-3">
          <div className="flex h-11 w-[310px] items-center gap-2 rounded-full border border-[#e4e7f2] bg-white px-4 text-[#9ca3af] shadow-sm">
            <span className="material-symbols-outlined text-[18px]">search</span>
            <input
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search my ideas..."
              className="w-full bg-transparent text-sm outline-none placeholder:text-[#9ca3af]"
            />
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">My Ideas</h2>
            <p className="text-sm text-[#616f89]">Ideas submitted by your account.</p>
          </div>
          <button
            type="button"
            className="rounded-lg bg-primary px-6 py-2 font-semibold text-white shadow-md hover:bg-blue-700"
            onClick={() => navigate('/ideas/new')}
          >
            <span className="material-symbols-outlined mr-1 align-middle" style={{ fontSize: 18 }}>
              add
            </span>
            Submit New Idea
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-[#e5e7f3] bg-[#f6f7ff] p-4 shadow-sm">
          <div className="grid grid-cols-1 gap-2 md:grid-cols-5">
            <label className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-[#9ca3af]">
              Academic Year
              {selectedAcademicYear ? (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold normal-case ${
                    selectedAcademicYear.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                  }`}
                >
                  {selectedAcademicYear.isActive ? 'Active' : 'Inactive'}
                </span>
              ) : null}
            </label>
            <label className="text-[11px] font-semibold uppercase tracking-wide text-[#9ca3af]">Category</label>
            <label className="text-[11px] font-semibold uppercase tracking-wide text-[#9ca3af]">Department</label>
            <label className="text-[11px] font-semibold uppercase tracking-wide text-[#9ca3af]">Start Date</label>
            <label className="text-[11px] font-semibold uppercase tracking-wide text-[#9ca3af]">End Date</label>
          </div>
          <div className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-5">
            <select
              className="h-10 rounded-md border border-[#d9dbe8] bg-white px-3 text-sm"
              value={selectedAcademicYearId}
              onChange={(e) => {
                setPage(1)
                setSelectedAcademicYearId(e.target.value)
              }}
            >
              <option value="">All academic years</option>
              {academicYears.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} {item.isActive ? '(Active)' : '(Inactive)'}
                </option>
              ))}
            </select>
            <select
              className="h-10 rounded-md border border-[#d9dbe8] bg-white px-3 text-sm"
              value={selectedCategoryId}
              onChange={(e) => {
                setPage(1)
                setSelectedCategoryId(e.target.value)
              }}
            >
              <option value="">All categories</option>
              {categories.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
            <select
              className="h-10 rounded-md border border-[#d9dbe8] bg-white px-3 text-sm"
              value={selectedDepartmentId}
              onChange={(e) => {
                setPage(1)
                setSelectedDepartmentId(e.target.value)
              }}
            >
              <option value="">All departments</option>
              {departments.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.code ? `${item.code} - ${item.name}` : item.name}
                </option>
              ))}
            </select>
            <input
              type="date"
              className="h-10 rounded-md border border-[#d9dbe8] bg-white px-3 text-sm"
              value={fromDate}
              onChange={(e) => {
                setPage(1)
                setFromDate(e.target.value)
              }}
            />
            <input
              type="date"
              className="h-10 rounded-md border border-[#d9dbe8] bg-white px-3 text-sm"
              value={toDate}
              onChange={(e) => {
                setPage(1)
                setToDate(e.target.value)
              }}
            />
          </div>
          <button
            type="button"
            className="mt-3 text-sm font-semibold text-primary hover:underline"
            onClick={() => {
              setPage(1)
              setSelectedAcademicYearId(defaultAcademicYearId || '')
              setSelectedCategoryId('')
              setSelectedDepartmentId('')
              setFromDate('')
              setToDate('')
            }}
          >
            Clear filters
          </button>
        </div>

        {error && <div className="mt-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}

        <div className="mt-4 space-y-3">
          {loading ? (
            <div className="rounded-lg border bg-white p-4 dark:border-gray-700 dark:bg-[#111827]">Loading...</div>
          ) : filteredIdeas.length === 0 ? (
            <div className="rounded-lg border bg-white p-4 dark:border-gray-700 dark:bg-[#111827]">No ideas found.</div>
          ) : (
            filteredIdeas.map((idea) => (
              <div key={idea.id} className="rounded-xl border border-[#e3e6f1] bg-white p-5 shadow-sm transition hover:shadow-md">
                <div className="flex flex-col items-start justify-between gap-3 sm:flex-row">
                  <div>
                    <div className="text-xs text-[#6b7280]">
                      {getCategoryText(idea)} • {idea.academicYear?.name || 'N/A'} • {idea.createdAt ? new Date(idea.createdAt).toLocaleDateString() : '-'}
                    </div>
                    <button className="mt-1 text-left text-xl font-bold hover:text-primary" onClick={() => openIdeaDetail(idea.id)}>
                      {idea.title}
                    </button>
                    <p className="mt-1 line-clamp-2 text-sm text-[#4b5563]">{idea.description}</p>
                    <div className="mt-2 text-sm text-[#6b7280]">
                      By {idea.author?.displayName || 'Anonymous'} • {idea.viewCount ?? 0} views • {idea.uniqueViewCount ?? 0} unique
                    </div>
                  </div>
                  <button
                    type="button"
                    className="flex items-center justify-center gap-1 rounded-lg border border-[#dbe2f3] bg-white px-3 py-1.5 text-xs font-semibold text-[#374151] hover:bg-[#f8faff]"
                    onClick={() => editIdea(idea)}
                  >
                    <span className="material-symbols-outlined text-[14px]">edit</span>
                    Edit
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="mt-4 flex items-center justify-end gap-2">
          <span className="mr-3 text-xs text-[#8d93ab]">Showing {filteredIdeas.length} of {ideas.length} ideas</span>
          <button
            disabled={page <= 1}
            className="rounded-md border border-[#e0e2ee] bg-[#f3f4f8] px-3 py-1.5 text-sm text-[#6b7280] disabled:opacity-50"
            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
          >
            &lt;
          </button>
          {paginationItems.map((item, index) => {
            if (item === 'ellipsis') {
              return (
                <span key={`ellipsis-${index}`} className="px-1 text-sm text-[#6b7280]">
                  ...
                </span>
              )
            }

            return (
              <button
                key={item}
                type="button"
                className={`rounded-md px-3 py-1.5 text-sm font-semibold ${
                  item === page
                    ? 'bg-primary text-white'
                    : 'border border-[#e0e2ee] bg-[#f3f4f8] text-[#6b7280] hover:bg-[#eaedf5]'
                }`}
                onClick={() => setPage(item)}
                disabled={item === page}
              >
                {item}
              </button>
            )
          })}
          <button
            disabled={page >= totalPages}
            className="rounded-md border border-[#e0e2ee] bg-[#f3f4f8] px-3 py-1.5 text-sm text-[#6b7280] disabled:opacity-50"
            onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
          >
            &gt;
          </button>
        </div>
      </div>
    </AppShell>
  )
}

export default MyIdeas
