import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { api } from '../services/api'
import { getAuthUser } from '../utils/auth'
import AppShell from '../components/AppShell'

type IdeaItem = {
  id: string
  title: string
  description: string
  category?: { name?: string } | null
  categories?: Array<{ id?: string; name?: string }> | null
  academicYear?: { id?: string; name?: string; isActive?: boolean } | null
  createdAt?: string
  viewCount?: number
  uniqueViewCount?: number
  popularityScore?: number
  score?: number
  upVotesCount?: number
  downVotesCount?: number
  author?: { displayName?: string } | null
}

type LatestCommentItem = {
  id: string
  content: string
  createdAt?: string
  idea?: { id?: string; title?: string } | null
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

type FeedTab = 'popular' | 'viewed' | 'latest' | 'comments'

const IdeaFeed = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const parseInitialTab = (): FeedTab => {
    const tabValue = searchParams.get('tab')
    if (tabValue === 'popular' || tabValue === 'viewed' || tabValue === 'latest' || tabValue === 'comments') {
      return tabValue
    }
    return 'popular'
  }
  const parseInitialPage = () => {
    const raw = Number(searchParams.get('page') || '1')
    return Number.isInteger(raw) && raw > 0 ? raw : 1
  }

  const getCategoryText = (idea: IdeaItem) => {
    const names = Array.isArray(idea.categories) ? idea.categories.map((c) => c?.name).filter(Boolean) : []
    if (names.length > 0) return names.join(', ')
    return idea.category?.name || 'Uncategorized'
  }

  const [tab, setTab] = useState<FeedTab>(parseInitialTab)
  const [isDefaultTabFlow, setIsDefaultTabFlow] = useState(!searchParams.get('tab'))
  const [page, setPage] = useState(parseInitialPage)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [ideas, setIdeas] = useState<IdeaItem[]>([])
  const [comments, setComments] = useState<LatestCommentItem[]>([])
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
  const [isFilterReady, setIsFilterReady] = useState(false)
  const [showAcademicYearEmptyHint, setShowAcademicYearEmptyHint] = useState(false)
  const [searchText, setSearchText] = useState('')
  const navigate = useNavigate()
  const authUser = getAuthUser()
  const canDeleteIdeas = authUser?.role === 'ADMIN' || authUser?.role === 'QA_MANAGER'
  const canSubmitIdea =
    authUser?.role !== 'ADMIN' && authUser?.role !== 'QA_MANAGER' && authUser?.role !== 'QA_COORDINATOR'

  const loadFeed = async (targetTab: FeedTab, targetPage: number) => {
    setLoading(true)
    setError(null)
    try {
      if (targetTab === 'comments') {
        const params = new URLSearchParams()
        params.set('limit', '5')
        if (selectedCategoryId) params.set('categoryId', selectedCategoryId)
        if (selectedDepartmentId) params.set('departmentId', selectedDepartmentId)
        if (selectedAcademicYearId) params.set('academicYearId', selectedAcademicYearId)
        if (fromDate) params.set('fromDate', fromDate)
        if (toDate) params.set('toDate', toDate)
        const res = await api.get<ApiListResponse<LatestCommentItem>>(`/api/ideas/comments/latest?${params.toString()}`)
        setComments(Array.isArray(res?.data) ? res.data : [])
        setIdeas([])
        setTotalPages(1)
        setShowAcademicYearEmptyHint(false)
      } else {
        const params = new URLSearchParams()
        params.set('page', String(targetPage))
        params.set('limit', '5')
        if (selectedCategoryId) params.set('categoryId', selectedCategoryId)
        if (selectedDepartmentId) params.set('departmentId', selectedDepartmentId)
        if (selectedAcademicYearId) params.set('academicYearId', selectedAcademicYearId)
        if (fromDate) params.set('fromDate', fromDate)
        if (toDate) params.set('toDate', toDate)

        const endpointByTab: Record<'popular' | 'viewed' | 'latest', string> = {
          popular: '/api/ideas/most-popular',
          viewed: '/api/ideas/most-viewed',
          latest: '/api/ideas/latest',
        }

        if (isDefaultTabFlow) {
          const fallbackOrder: Array<'popular' | 'viewed' | 'latest'> = ['popular', 'viewed', 'latest']
          let matchedTab: 'popular' | 'viewed' | 'latest' | null = null
          let matchedResponse: ApiListResponse<IdeaItem> | null = null

          for (const fallbackTab of fallbackOrder) {
            const candidateResponse = await api.get<ApiListResponse<IdeaItem>>(
              `${endpointByTab[fallbackTab]}?${params.toString()}`
            )
            const candidateItems = Array.isArray(candidateResponse?.data) ? candidateResponse.data : []
            if (candidateItems.length > 0) {
              matchedTab = fallbackTab
              matchedResponse = candidateResponse
              break
            }
          }

          if (matchedTab && matchedResponse) {
            setIdeas(Array.isArray(matchedResponse?.data) ? matchedResponse.data : [])
            setComments([])
            setTotalPages(Math.max(1, Number(matchedResponse?.meta?.totalPages ?? 1)))
            setShowAcademicYearEmptyHint(false)
            if (tab !== matchedTab) {
              setTab(matchedTab)
            }
          } else {
            setIdeas([])
            setComments([])
            setTotalPages(1)
            setShowAcademicYearEmptyHint(true)
            if (tab !== 'latest') {
              setTab('latest')
            }
          }
        } else {
          const endpoint =
            targetTab === 'popular'
              ? endpointByTab.popular
              : targetTab === 'viewed'
                ? endpointByTab.viewed
                : endpointByTab.latest
          const res = await api.get<ApiListResponse<IdeaItem>>(`${endpoint}?${params.toString()}`)
          setIdeas(Array.isArray(res?.data) ? res.data : [])
          setComments([])
          setTotalPages(Math.max(1, Number(res?.meta?.totalPages ?? 1)))
          setShowAcademicYearEmptyHint(false)
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load feed')
      setIdeas([])
      setComments([])
      setTotalPages(1)
      setShowAcademicYearEmptyHint(false)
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
    void loadFeed(tab, page)
  }, [tab, page, selectedCategoryId, selectedDepartmentId, selectedAcademicYearId, fromDate, toDate, isFilterReady])

  useEffect(() => {
    const refreshFeed = () => {
      void loadFeed(tab, page)
    }

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        refreshFeed()
      }
    }

    window.addEventListener('focus', refreshFeed)
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      window.removeEventListener('focus', refreshFeed)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [tab, page, selectedCategoryId, selectedDepartmentId, selectedAcademicYearId, fromDate, toDate])

  useEffect(() => {
    const params = new URLSearchParams()
    params.set('tab', tab)
    params.set('page', String(page))
    if (selectedCategoryId) params.set('categoryId', selectedCategoryId)
    if (selectedDepartmentId) params.set('departmentId', selectedDepartmentId)
    if (selectedAcademicYearId) params.set('academicYearId', selectedAcademicYearId)
    if (fromDate) params.set('fromDate', fromDate)
    if (toDate) params.set('toDate', toDate)
    setSearchParams(params, { replace: true })
  }, [tab, page, selectedCategoryId, selectedDepartmentId, selectedAcademicYearId, fromDate, toDate, setSearchParams])

  useEffect(() => {
    void loadFilterOptions()
  }, [])

  const changeTab = (nextTab: FeedTab) => {
    setIsDefaultTabFlow(false)
    setTab(nextTab)
    setPage(1)
  }

  const voteIdea = (ideaId: string, type: 'UP' | 'DOWN') => {
    const targetIdea = ideas.find((item) => item.id === ideaId)
    if (targetIdea?.academicYear?.isActive === false) {
      setError('This idea belongs to an INACTIVE academic year, so voting is not allowed.')
      return
    }
    void (async () => {
      try {
        await api.post(`/api/ideas/${ideaId}/votes`, { type })
        await loadFeed(tab, page)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to vote')
      }
    })()
  }

  const editIdea = (idea: IdeaItem) => {
    if (idea.academicYear?.isActive === false) {
      setError('This idea belongs to an INACTIVE academic year, so editing is not allowed.')
      return
    }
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
        await loadFeed(tab, page)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update idea')
      }
    })()
  }

  const deleteIdea = (idea: IdeaItem) => {
    if (idea.academicYear?.isActive === false) {
      setError('This idea belongs to an INACTIVE academic year, so deletion is not allowed.')
      return
    }
    if (!window.confirm('Delete this idea?')) return
    void (async () => {
      try {
        await api.delete(`/api/ideas/${idea.id}`)
        await loadFeed(tab, page)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to delete idea')
      }
    })()
  }

  const openIdeaDetail = (ideaId: string) => {
    const viewerKey = authUser?.id || 'guest'
    const storageKey = `idea-viewed:${viewerKey}`
    let seenIds: string[] = []
    try {
      const raw = sessionStorage.getItem(storageKey)
      seenIds = raw ? JSON.parse(raw) as string[] : []
    } catch {
      seenIds = []
    }

    const hasSeen = seenIds.includes(ideaId)
    if (!hasSeen) {
      seenIds.push(ideaId)
      try {
        sessionStorage.setItem(storageKey, JSON.stringify(seenIds))
      } catch {
        // ignore storage failure
      }
    }

    setIdeas((prev) =>
      prev.map((item) =>
        item.id === ideaId
          ? {
              ...item,
              viewCount: Number(item.viewCount ?? 0) + 1,
              uniqueViewCount: Number(item.uniqueViewCount ?? 0) + (hasSeen ? 0 : 1),
            }
          : item
      )
    )
    navigate(`/ideas/${ideaId}`)
  }

  const filteredIdeas = ideas.filter((idea) => {
    if (!searchText.trim()) return true
    const keyword = searchText.trim().toLowerCase()
    return idea.title.toLowerCase().includes(keyword) || idea.description.toLowerCase().includes(keyword)
  })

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

  const selectedAcademicYear = academicYears.find((item) => item.id === selectedAcademicYearId) || null

  return (
    <AppShell>
      <div className="mx-auto max-w-[1280px] p-6 md:p-10">
          <div className="mb-5 flex items-center justify-end gap-3">
            <div className="flex h-11 w-[310px] items-center gap-2 rounded-full border border-[#e4e7f2] bg-white px-4 text-[#9ca3af] shadow-sm">
              <span className="material-symbols-outlined text-[18px]">search</span>
              <input
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search ideas..."
                className="w-full bg-transparent text-sm outline-none placeholder:text-[#9ca3af]"
              />
            </div>
          </div>

          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">Idea Feed</h2>
                <p className="text-sm text-[#616f89]">Most Popular, Most Viewed, Latest Ideas, and Latest Comments.</p>
              </div>
              {canSubmitIdea ? (
                <div className="flex w-full flex-wrap items-center justify-end gap-2 md:w-auto">
                  <button
                    type="button"
                    className="rounded-lg bg-primary px-6 py-2 text-white font-semibold shadow-md hover:bg-blue-700 disabled:opacity-60"
                    onClick={() => navigate('/ideas/new')}
                  >
                    <span className="material-symbols-outlined align-middle mr-1" style={{ fontSize: 18 }}>
                      add
                    </span>
                    Submit New Idea
                  </button>
                </div>
              ) : null}
            </div>

            <div className="mt-6 border-b border-[#dbdfe6] flex gap-8 text-sm font-semibold">
              <button type="button" className={`pb-3 ${tab === 'popular' ? 'text-primary border-b-2 border-primary' : 'text-[#616f89]'}`} onClick={() => changeTab('popular')}>Most Popular</button>
              <button type="button" className={`pb-3 ${tab === 'viewed' ? 'text-primary border-b-2 border-primary' : 'text-[#616f89]'}`} onClick={() => changeTab('viewed')}>Most Viewed</button>
              <button type="button" className={`pb-3 ${tab === 'latest' ? 'text-primary border-b-2 border-primary' : 'text-[#616f89]'}`} onClick={() => changeTab('latest')}>Latest Ideas</button>
              <button type="button" className={`pb-3 ${tab === 'comments' ? 'text-primary border-b-2 border-primary' : 'text-[#616f89]'}`} onClick={() => changeTab('comments')}>Latest Comments</button>
            </div>

            <div className="mt-4 rounded-xl border border-[#e5e7f3] bg-[#f6f7ff] p-4 shadow-sm">
                <div className="grid grid-cols-1 gap-2 md:grid-cols-5">
                  <label className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-[#9ca3af]">
                    Academic Year
                    {selectedAcademicYear ? (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold normal-case ${
                          selectedAcademicYear.isActive
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-rose-100 text-rose-700'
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
              ) : tab === 'comments' ? (
                comments.length === 0 ? (
                  <div className="rounded-lg border bg-white p-4 dark:border-gray-700 dark:bg-[#111827]">No comments yet.</div>
                ) : (
                  comments.map((comment) => (
                    <div key={comment.id} className="rounded-lg border bg-white p-4 dark:border-gray-700 dark:bg-[#111827]">
                      <div className="text-xs text-[#6b7280]">
                        {comment.author?.displayName || 'Anonymous'} • {comment.createdAt ? new Date(comment.createdAt).toLocaleString() : '-'}
                      </div>
                      <div className="mt-2 text-sm">{comment.content}</div>
                      {comment.idea?.id ? (
                        <button className="mt-2 text-xs text-primary" onClick={() => navigate(`/ideas/${comment.idea?.id}`)}>
                          View Idea: {comment.idea?.title || 'Untitled'}
                        </button>
                      ) : null}
                    </div>
                  ))
                )
              ) : filteredIdeas.length === 0 ? (
                <div className="rounded-2xl border border-[#ececf6] bg-white px-6 py-14 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#e5ebff] text-primary">
                    <span className="material-symbols-outlined text-[28px]">tips_and_updates</span>
                  </div>
                  <h3 className="mt-5 text-4xl font-bold text-[#1f2d5a]">No ideas found.</h3>
                  <p className="mx-auto mt-2 max-w-lg text-lg text-[#7a86a8]">
                    {showAcademicYearEmptyHint
                      ? 'No ideas have been submitted in this academic year yet. Be the first one.'
                      : 'The innovation well seems dry at the moment. Adjust your filters or be the first to spark a new concept!'}
                  </p>
                  <button
                    type="button"
                    className="mt-6 rounded-xl bg-[#dbe3ff] px-6 py-2 text-base font-semibold text-[#4861b8]"
                    onClick={() => {
                      setPage(1)
                      setSelectedAcademicYearId(defaultAcademicYearId || '')
                      setSelectedCategoryId('')
                      setSelectedDepartmentId('')
                      setFromDate('')
                      setToDate('')
                    }}
                  >
                    Reset Filter View
                  </button>
                </div>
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
                        <p className="mt-1 text-sm text-[#4b5563] line-clamp-2">{idea.description}</p>
                        <div className="mt-2 text-sm text-[#6b7280]">
                          By {idea.author?.displayName || 'Anonymous'} • {idea.viewCount ?? 0} views • {idea.uniqueViewCount ?? 0} unique • Score {idea.score ?? idea.popularityScore ?? 0}
                        </div>
                      </div>
                      <div className="flex min-w-[112px] flex-col gap-1.5 rounded-xl border border-[#e8ebf5] bg-[#fbfcff] p-2">
                        {idea.academicYear?.isActive === false ? (
                          <div className="rounded bg-rose-100 px-2 py-1 text-center text-[10px] font-semibold text-rose-700">
                            AY Inactive
                          </div>
                        ) : null}
                        <button
                          type="button"
                          className="flex items-center justify-between rounded-lg border border-[#e2e5ef] bg-white px-2 py-1 text-xs font-semibold text-[#334155] hover:bg-[#f5f7ff] disabled:opacity-50"
                          disabled={idea.academicYear?.isActive === false}
                          onClick={() => voteIdea(idea.id, 'UP')}
                        >
                          <span className="material-symbols-outlined text-[14px] text-amber-500">thumb_up</span>
                          <span>{idea.upVotesCount ?? 0}</span>
                        </button>
                        <button
                          type="button"
                          className="flex items-center justify-between rounded-lg border border-[#e2e5ef] bg-white px-2 py-1 text-xs font-semibold text-[#334155] hover:bg-[#f5f7ff] disabled:opacity-50"
                          disabled={idea.academicYear?.isActive === false}
                          onClick={() => voteIdea(idea.id, 'DOWN')}
                        >
                          <span className="material-symbols-outlined text-[14px] text-orange-500">thumb_down</span>
                          <span>{idea.downVotesCount ?? 0}</span>
                        </button>
                        <button
                          type="button"
                          className="flex items-center justify-center gap-1 rounded-lg border border-[#dbe2f3] bg-white px-2 py-1 text-xs font-semibold text-[#374151] hover:bg-[#f8faff] disabled:opacity-50"
                          disabled={idea.academicYear?.isActive === false}
                          onClick={() => editIdea(idea)}
                        >
                          <span className="material-symbols-outlined text-[14px]">edit</span>
                          Edit
                        </button>
                        {canDeleteIdeas ? (
                          <button
                            type="button"
                            className="flex items-center justify-center gap-1 rounded-lg border border-red-300 bg-white px-2 py-1 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                            disabled={idea.academicYear?.isActive === false}
                            onClick={() => deleteIdea(idea)}
                          >
                            <span className="material-symbols-outlined text-[14px]">delete</span>
                            Delete
                          </button>
                        ) : null}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {tab !== 'comments' ? (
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
            ) : null}
      </div>
    </AppShell>
  )
}

export default IdeaFeed
