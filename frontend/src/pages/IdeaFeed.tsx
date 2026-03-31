import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import SubmitIdea from './SubmitIdea'
import { api } from '../services/api'
import { getAuthUser } from '../utils/auth'

type IdeaItem = {
  id: string
  title: string
  description: string
  category?: { name?: string } | null
  categories?: Array<{ id?: string; name?: string }> | null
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
    departments?: Array<{ id: string; code?: string; name: string }>
  }
}
type NotificationItem = {
  id: string
  type?: string
  title: string
  message: string
  link?: string | null
  isRead: boolean
  createdAt?: string
}

const TYPE_BADGE_CLASS: Record<string, string> = {
  IDEA_SUBMITTED: 'bg-blue-100 text-blue-700',
  IDEA_COMMENTED: 'bg-emerald-100 text-emerald-700',
  SYSTEM_EVENT: 'bg-amber-100 text-amber-700',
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

  const [showSubmitModal, setShowSubmitModal] = useState(false)
  const [tab, setTab] = useState<FeedTab>(parseInitialTab)
  const [page, setPage] = useState(parseInitialPage)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [ideas, setIdeas] = useState<IdeaItem[]>([])
  const [comments, setComments] = useState<LatestCommentItem[]>([])
  const [totalPages, setTotalPages] = useState(1)
  const [unreadCount, setUnreadCount] = useState(0)
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [showNotifications, setShowNotifications] = useState(false)
  const [showHelp, setShowHelp] = useState(false)
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const [categories, setCategories] = useState<Array<{ id: string; name: string }>>([])
  const [departments, setDepartments] = useState<Array<{ id: string; code?: string; name: string }>>([])
  const [selectedCategoryId, setSelectedCategoryId] = useState(searchParams.get('categoryId') || '')
  const [selectedDepartmentId, setSelectedDepartmentId] = useState(searchParams.get('departmentId') || '')
  const [fromDate, setFromDate] = useState(searchParams.get('fromDate') || '')
  const [toDate, setToDate] = useState(searchParams.get('toDate') || '')
  const [searchText, setSearchText] = useState('')
  const navigate = useNavigate()
  const authUser = getAuthUser()
  const canDeleteIdeas = authUser?.role === 'ADMIN' || authUser?.role === 'QA_MANAGER'
  const canViewAnalytics = authUser?.role === 'ADMIN' || authUser?.role === 'QA_MANAGER'

  const loadFeed = async (targetTab: FeedTab, targetPage: number) => {
    setLoading(true)
    setError(null)
    try {
      if (targetTab === 'comments') {
        const res = await api.get<ApiListResponse<LatestCommentItem>>('/api/ideas/comments/latest?limit=5')
        setComments(Array.isArray(res?.data) ? res.data : [])
        setIdeas([])
        setTotalPages(1)
      } else {
        const params = new URLSearchParams()
        params.set('page', String(targetPage))
        params.set('limit', '5')
        if (selectedCategoryId) params.set('categoryId', selectedCategoryId)
        if (selectedDepartmentId) params.set('departmentId', selectedDepartmentId)
        if (fromDate) params.set('fromDate', fromDate)
        if (toDate) params.set('toDate', toDate)
        const endpoint =
          targetTab === 'popular'
            ? '/api/ideas/most-popular'
            : targetTab === 'viewed'
              ? '/api/ideas/most-viewed'
              : '/api/ideas/latest'
        const res = await api.get<ApiListResponse<IdeaItem>>(`${endpoint}?${params.toString()}`)
        setIdeas(Array.isArray(res?.data) ? res.data : [])
        setComments([])
        setTotalPages(Math.max(1, Number(res?.meta?.totalPages ?? 1)))
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load feed')
      setIdeas([])
      setComments([])
      setTotalPages(1)
    } finally {
      setLoading(false)
    }
  }

  const loadFilterOptions = async () => {
    try {
      const res = await api.get<FeedFiltersResponse>('/api/ideas/filters')
      setCategories(Array.isArray(res?.data?.categories) ? res.data.categories : [])
      setDepartments(Array.isArray(res?.data?.departments) ? res.data.departments : [])
    } catch {
      setCategories([])
      setDepartments([])
    }
  }

  const loadNotifications = async () => {
    try {
      const [countRes, listRes] = await Promise.all([
        api.get<{ data: { unreadCount: number } }>('/api/notifications/unread-count'),
        api.get<ApiListResponse<NotificationItem>>('/api/notifications?limit=8'),
      ])
      setUnreadCount(Number(countRes?.data?.unreadCount ?? 0))
      setNotifications(Array.isArray(listRes?.data) ? listRes.data : [])
    } catch {
      setUnreadCount(0)
      setNotifications([])
    }
  }

  useEffect(() => {
    void loadFeed(tab, page)
  }, [tab, page, selectedCategoryId, selectedDepartmentId, fromDate, toDate])

  useEffect(() => {
    const refreshFeed = () => {
      void loadFeed(tab, page)
      void loadNotifications()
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
  }, [tab, page, selectedCategoryId, selectedDepartmentId, fromDate, toDate])

  useEffect(() => {
    const params = new URLSearchParams()
    params.set('tab', tab)
    params.set('page', String(page))
    if (selectedCategoryId) params.set('categoryId', selectedCategoryId)
    if (selectedDepartmentId) params.set('departmentId', selectedDepartmentId)
    if (fromDate) params.set('fromDate', fromDate)
    if (toDate) params.set('toDate', toDate)
    setSearchParams(params, { replace: true })
  }, [tab, page, selectedCategoryId, selectedDepartmentId, fromDate, toDate, setSearchParams])

  useEffect(() => {
    void loadNotifications()
    void loadFilterOptions()
  }, [])

  const changeTab = (nextTab: FeedTab) => {
    setTab(nextTab)
    setPage(1)
  }

  const voteIdea = (ideaId: string, type: 'UP' | 'DOWN') => {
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

  const openNotification = (item: NotificationItem) => {
    void (async () => {
      try {
        if (!item.isRead) {
          await api.patch(`/api/notifications/${item.id}/read`, {})
        }
      } catch {
        // no-op
      } finally {
        await loadNotifications()
        if (item.link) navigate(item.link)
      }
    })()
  }

  const markAllNotificationsRead = () => {
    void (async () => {
      try {
        await api.patch('/api/notifications/read-all', {})
        await loadNotifications()
      } catch {
        // no-op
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

  return (
    <div className="flex min-h-screen bg-[#f6f7fc] text-[#111318] font-display">
      <aside className="hidden w-[240px] flex-none flex-col border-r border-[#e5e7eb] bg-white p-5 md:flex">
        <div className="flex items-center gap-3 px-1">
          <div className="flex flex-col">
            <span className="text-[22px] font-extrabold leading-[1.05] text-[#2451da]">UniIdeas</span>
            <span className="mt-1 text-[10px] font-semibold tracking-[0.16em] text-[#9ca3af]">IDEA MANAGEMENT</span>
          </div>
        </div>

        <nav className="mt-8 space-y-1 text-[13px]">
          <button
            type="button"
            className="flex w-full items-center gap-3 rounded-md border-l-[3px] border-primary bg-[#eff6ff] px-3 py-2.5 text-left text-[13px] font-semibold text-primary"
            aria-current="page"
            onClick={() => navigate('/feed')}
          >
            <span className="material-symbols-outlined text-[18px]">dashboard</span>
            <span className="truncate">Idea Feed</span>
          </button>

          <button
            type="button"
            className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-[13px] text-[#6b7280] hover:bg-[#f3f4f6]"
            onClick={() => navigate('/submit')}
          >
            <span className="material-symbols-outlined text-[18px]">add_circle</span>
            <span className="truncate">Submit Idea</span>
          </button>

          <button
            type="button"
            className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-[13px] text-[#6b7280] hover:bg-[#f3f4f6]"
            onClick={() => navigate('/profile')}
          >
            <span className="material-symbols-outlined text-[18px]">person</span>
            <span className="truncate">My Profile</span>
          </button>

          <button
            type="button"
            className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-[13px] text-[#6b7280] hover:bg-[#f3f4f6]"
            onClick={() => navigate('/notifications')}
          >
            <span className="material-symbols-outlined text-[18px]">notifications</span>
            <span className="truncate">Notifications</span>
          </button>

          {canViewAnalytics ? (
            <button
              type="button"
              className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-[13px] text-[#6b7280] hover:bg-[#f3f4f6]"
              onClick={() => navigate('/analytics')}
            >
              <span className="material-symbols-outlined text-[18px]">insights</span>
              <span className="truncate">Analytics</span>
            </button>
          ) : null}

          {authUser?.role === 'ADMIN' ? (
            <button
              type="button"
              className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-[13px] text-[#6b7280] hover:bg-[#f3f4f6]"
              onClick={() => navigate('/admin/config')}
            >
              <span className="material-symbols-outlined text-[18px]">settings</span>
              <span className="truncate">Admin Config</span>
            </button>
          ) : null}
        </nav>

        <div className="mt-auto">
          <div className="mt-4 space-y-3">
            <button
              type="button"
              className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-[13px] font-semibold text-[#6b7280] hover:bg-[#f3f4f6]"
              onClick={() => {
                localStorage.removeItem('accessToken')
                localStorage.removeItem('authUser')
                navigate('/login')
              }}
            >
              <span className="material-symbols-outlined text-[18px]">logout</span>
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 overflow-y-auto">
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
            <button type="button" className="text-[#6b7280]" onClick={() => setShowNotifications((prev) => !prev)}>
              <span className="material-symbols-outlined text-[18px]">notifications</span>
            </button>
            <div className="relative">
              <button
                type="button"
                className="text-[#6b7280]"
                onClick={() => {
                  setShowHelp((prev) => !prev)
                  setShowProfileMenu(false)
                }}
              >
                <span className="material-symbols-outlined text-[18px]">help</span>
              </button>
              {showHelp ? (
                <div className="absolute right-0 top-8 z-20 w-64 rounded-xl border border-[#e5e7eb] bg-white p-3 text-xs text-[#475569] shadow-lg">
                  <p className="font-semibold text-[#1f2d5a]">Quick Help</p>
                  <p className="mt-1">Use notifications for updates and avatar menu for profile/admin actions.</p>
                </div>
              ) : null}
            </div>
            <div className="relative">
              <button
                type="button"
                className="h-8 w-8 rounded-full border-2 border-[#1f4ed8] bg-[#f6d6a8]"
                onClick={() => {
                  setShowProfileMenu((prev) => !prev)
                  setShowHelp(false)
                }}
              />
              {showProfileMenu ? (
                <div className="absolute right-0 top-10 z-20 w-44 rounded-xl border border-[#e5e7eb] bg-white p-1 shadow-lg">
                  <button type="button" className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-[#f3f4f6]" onClick={() => navigate('/profile')}>
                    My Profile
                  </button>
                  {authUser?.role === 'ADMIN' ? (
                    <button type="button" className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-[#f3f4f6]" onClick={() => navigate('/admin/config')}>
                      Admin Config
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className="w-full rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                    onClick={() => {
                      localStorage.removeItem('accessToken')
                      localStorage.removeItem('authUser')
                      navigate('/login')
                    }}
                  >
                    Logout
                  </button>
                </div>
              ) : null}
            </div>
          </div>

          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">Idea Feed</h2>
                <p className="text-sm text-[#616f89]">Most Popular, Most Viewed, Latest Ideas, and Latest Comments.</p>
              </div>
              <div className="relative flex w-full flex-wrap items-center justify-end gap-2 md:w-auto">
                <button
                  type="button"
                  className="relative rounded-lg border bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-[#111827]"
                  onClick={() => setShowNotifications((prev) => !prev)}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
                    notifications
                  </span>
                  {unreadCount > 0 ? (
                    <span className="absolute -right-1 -top-1 rounded-full bg-red-500 px-1.5 text-[10px] text-white">
                      {unreadCount}
                    </span>
                  ) : null}
                </button>

                <button
                  type="button"
                  className="rounded-lg bg-primary px-6 py-2 text-white font-semibold shadow-md hover:bg-blue-700 disabled:opacity-60"
                  onClick={() => setShowSubmitModal(true)}
                >
                  <span className="material-symbols-outlined align-middle mr-1" style={{ fontSize: 18 }}>
                    add
                  </span>
                  Submit New Idea
                </button>
                {showNotifications ? (
                  <div className="absolute right-0 top-11 z-20 w-[92vw] max-w-80 rounded-lg border bg-white p-2 shadow-xl dark:border-gray-700 dark:bg-[#111827]">
                    <div className="mb-2 flex items-center justify-between px-2">
                      <span className="text-xs font-semibold text-[#6b7280]">Notifications</span>
                      <button className="text-xs text-primary" onClick={markAllNotificationsRead}>Mark all read</button>
                    </div>
                    <div className="max-h-72 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="px-2 py-3 text-xs text-[#6b7280]">No notifications.</div>
                      ) : notifications.map((item) => (
                        <button
                          key={item.id}
                          className={`w-full rounded px-2 py-2 text-left text-xs hover:bg-[#f8fafc] ${item.isRead ? 'text-[#6b7280]' : 'bg-[#eff6ff] text-[#1d4ed8]'}`}
                          onClick={() => openNotification(item)}
                        >
                          <div className={`mb-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${TYPE_BADGE_CLASS[item.type || ''] || 'bg-gray-100 text-gray-700'}`}>
                            {item.type || 'NOTIFICATION'}
                          </div>
                          <div className="font-semibold">{item.title}</div>
                          <div>{item.message}</div>
                        </button>
                      ))}
                    </div>
                    <button
                      className="mt-2 w-full rounded border px-2 py-1 text-xs text-primary"
                      onClick={() => {
                        setShowNotifications(false)
                        navigate('/notifications')
                      }}
                    >
                      View all notifications
                    </button>
                  </div>
                ) : null}
              </div>
            </div>

            <div className="mt-6 border-b border-[#dbdfe6] flex gap-8 text-sm font-semibold">
              <button type="button" className={`pb-3 ${tab === 'popular' ? 'text-primary border-b-2 border-primary' : 'text-[#616f89]'}`} onClick={() => changeTab('popular')}>Most Popular</button>
              <button type="button" className={`pb-3 ${tab === 'viewed' ? 'text-primary border-b-2 border-primary' : 'text-[#616f89]'}`} onClick={() => changeTab('viewed')}>Most Viewed</button>
              <button type="button" className={`pb-3 ${tab === 'latest' ? 'text-primary border-b-2 border-primary' : 'text-[#616f89]'}`} onClick={() => changeTab('latest')}>Latest Ideas</button>
              <button type="button" className={`pb-3 ${tab === 'comments' ? 'text-primary border-b-2 border-primary' : 'text-[#616f89]'}`} onClick={() => changeTab('comments')}>Latest Comments</button>
            </div>

            {tab !== 'comments' ? (
              <div className="mt-4 rounded-xl border border-[#e5e7f3] bg-[#f6f7ff] p-4 shadow-sm">
                <div className="grid grid-cols-1 gap-2 md:grid-cols-4">
                  <label className="text-[11px] font-semibold uppercase tracking-wide text-[#9ca3af]">Category</label>
                  <label className="text-[11px] font-semibold uppercase tracking-wide text-[#9ca3af]">Department</label>
                  <label className="text-[11px] font-semibold uppercase tracking-wide text-[#9ca3af]">Start Date</label>
                  <label className="text-[11px] font-semibold uppercase tracking-wide text-[#9ca3af]">End Date</label>
                </div>
                <div className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-4">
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
                    setSelectedCategoryId('')
                    setSelectedDepartmentId('')
                    setFromDate('')
                    setToDate('')
                  }}
                >
                  Clear filters
                </button>
              </div>
            ) : null}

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
                    The innovation well seems dry at the moment. Adjust your filters or be the first to spark a new concept!
                  </p>
                  <button
                    type="button"
                    className="mt-6 rounded-xl bg-[#dbe3ff] px-6 py-2 text-base font-semibold text-[#4861b8]"
                    onClick={() => {
                      setPage(1)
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
                          {getCategoryText(idea)} • {idea.createdAt ? new Date(idea.createdAt).toLocaleDateString() : '-'}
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
                        <button
                          type="button"
                          className="flex items-center justify-between rounded-lg border border-[#e2e5ef] bg-white px-2 py-1 text-xs font-semibold text-[#334155] hover:bg-[#f5f7ff]"
                          onClick={() => voteIdea(idea.id, 'UP')}
                        >
                          <span className="material-symbols-outlined text-[14px] text-amber-500">thumb_up</span>
                          <span>{idea.upVotesCount ?? 0}</span>
                        </button>
                        <button
                          type="button"
                          className="flex items-center justify-between rounded-lg border border-[#e2e5ef] bg-white px-2 py-1 text-xs font-semibold text-[#334155] hover:bg-[#f5f7ff]"
                          onClick={() => voteIdea(idea.id, 'DOWN')}
                        >
                          <span className="material-symbols-outlined text-[14px] text-orange-500">thumb_down</span>
                          <span>{idea.downVotesCount ?? 0}</span>
                        </button>
                        <button
                          type="button"
                          className="flex items-center justify-center gap-1 rounded-lg border border-[#dbe2f3] bg-white px-2 py-1 text-xs font-semibold text-[#374151] hover:bg-[#f8faff]"
                          onClick={() => editIdea(idea)}
                        >
                          <span className="material-symbols-outlined text-[14px]">edit</span>
                          Edit
                        </button>
                        {canDeleteIdeas ? (
                          <button
                            type="button"
                            className="flex items-center justify-center gap-1 rounded-lg border border-red-300 bg-white px-2 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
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
                <span className="rounded-md bg-primary px-3 py-1.5 text-sm font-semibold text-white">{page}</span>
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

      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <SubmitIdea
            onCancel={() => setShowSubmitModal(false)}
            onAgree={() => {
              setShowSubmitModal(false)
              navigate('/ideas/new')
            }}
          />
        </div>
      )}
    </div>
    </div>
  )
}

export default IdeaFeed

