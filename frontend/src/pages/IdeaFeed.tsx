import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import SubmitIdea from './SubmitIdea'
import { api } from '../services/api'
import { clearAuthSession, getAuthUser } from '../utils/auth'
import ThemeToggle from '../components/ThemeToggle'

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
  const [categories, setCategories] = useState<Array<{ id: string; name: string }>>([])
  const [departments, setDepartments] = useState<Array<{ id: string; code?: string; name: string }>>([])
  const [selectedCategoryId, setSelectedCategoryId] = useState(searchParams.get('categoryId') || '')
  const [selectedDepartmentId, setSelectedDepartmentId] = useState(searchParams.get('departmentId') || '')
  const [fromDate, setFromDate] = useState(searchParams.get('fromDate') || '')
  const [toDate, setToDate] = useState(searchParams.get('toDate') || '')
  const navigate = useNavigate()
  const authUser = getAuthUser()
  const canViewAnalytics = authUser?.role === 'ADMIN' || authUser?.role === 'QA_MANAGER'
  const canViewExport = authUser?.role === 'QA_MANAGER'
  const canViewCategories = authUser?.role === 'QA_MANAGER'
  const canDeleteIdeas = authUser?.role === 'ADMIN' || authUser?.role === 'QA_MANAGER'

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

  return (
    <div className="font-display bg-background-light dark:bg-[#0b1220] text-[#111318] dark:text-white">
      <div className="relative flex min-h-screen w-full overflow-hidden">
        <div className="w-64 flex-none hidden md:flex flex-col justify-between border-r border-[#dbdfe6] dark:border-gray-800 bg-white dark:bg-[#1a202c] p-4">
          <div className="flex flex-col gap-2">
            <button className="text-left rounded-lg bg-primary/10 px-3 py-2 text-primary" onClick={() => navigate('/feed')}>Home Feed</button>
            <button className="text-left rounded-lg px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-800" onClick={() => navigate('/submit')}>Submit Idea</button>
            <button className="text-left rounded-lg px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-800" onClick={() => navigate('/profile')}>My Profile</button>
            {canViewCategories ? <button className="text-left rounded-lg px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-800" onClick={() => navigate('/categories')}>Categories</button> : null}
            {canViewAnalytics ? <button className="text-left rounded-lg px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-800" onClick={() => navigate('/analytics')}>Analytics</button> : null}
            {canViewExport ? <button className="text-left rounded-lg px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-800" onClick={() => navigate('/reports/export')}>Exports</button> : null}
          </div>
          <button
            className="rounded-lg border px-3 py-2 text-sm"
            onClick={() => {
              clearAuthSession()
              navigate('/login')
            }}
          >
            Logout
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-5xl p-4 md:p-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-2xl font-bold">Idea Feed</h2>
                <p className="text-sm text-[#616f89] dark:text-gray-400">Most Popular, Most Viewed, Latest Ideas, and Latest Comments.</p>
              </div>
              <div className="relative flex w-full flex-wrap items-center justify-end gap-2 md:w-auto">
                <ThemeToggle />
                <button
                  className="relative rounded-lg border bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-[#111827]"
                  onClick={() => setShowNotifications((prev) => !prev)}
                >
                  🔔
                  {unreadCount > 0 ? (
                    <span className="absolute -right-1 -top-1 rounded-full bg-red-500 px-1.5 text-[10px] text-white">
                      {unreadCount}
                    </span>
                  ) : null}
                </button>
                <button className="rounded-lg bg-primary px-4 py-2 text-white" onClick={() => setShowSubmitModal(true)}>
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

            <div className="mt-6 border-b border-[#dbdfe6] dark:border-gray-700 flex gap-4 text-sm font-semibold">
              <button className={`pb-3 ${tab === 'popular' ? 'text-primary border-b-2 border-primary' : 'text-[#616f89] dark:text-gray-400'}`} onClick={() => changeTab('popular')}>Most Popular</button>
              <button className={`pb-3 ${tab === 'viewed' ? 'text-primary border-b-2 border-primary' : 'text-[#616f89] dark:text-gray-400'}`} onClick={() => changeTab('viewed')}>Most Viewed</button>
              <button className={`pb-3 ${tab === 'latest' ? 'text-primary border-b-2 border-primary' : 'text-[#616f89] dark:text-gray-400'}`} onClick={() => changeTab('latest')}>Latest Ideas</button>
              <button className={`pb-3 ${tab === 'comments' ? 'text-primary border-b-2 border-primary' : 'text-[#616f89] dark:text-gray-400'}`} onClick={() => changeTab('comments')}>Latest Comments</button>
            </div>

            {tab !== 'comments' ? (
              <div className="mt-4 grid grid-cols-1 gap-2 rounded-lg border bg-white p-3 dark:border-gray-700 dark:bg-[#111827] md:grid-cols-5">
                <select
                  className="rounded border px-2 py-2 text-sm"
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
                  className="rounded border px-2 py-2 text-sm"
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
                  className="rounded border px-2 py-2 text-sm"
                  value={fromDate}
                  onChange={(e) => {
                    setPage(1)
                    setFromDate(e.target.value)
                  }}
                />
                <input
                  type="date"
                  className="rounded border px-2 py-2 text-sm"
                  value={toDate}
                  onChange={(e) => {
                    setPage(1)
                    setToDate(e.target.value)
                  }}
                />
                <button
                  className="rounded border px-2 py-2 text-sm hover:bg-gray-50"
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
              ) : ideas.length === 0 ? (
                <div className="rounded-lg border bg-white p-4 dark:border-gray-700 dark:bg-[#111827]">No ideas found.</div>
              ) : (
                ideas.map((idea) => (
                  <div key={idea.id} className="rounded-xl border bg-white p-4 dark:border-gray-700 dark:bg-[#111827]">
                    <div className="flex flex-col items-start justify-between gap-3 sm:flex-row">
                      <div>
                        <div className="text-xs text-[#6b7280]">
                          {getCategoryText(idea)} • {idea.createdAt ? new Date(idea.createdAt).toLocaleDateString() : '-'}
                        </div>
                        <button className="mt-1 text-left text-lg font-semibold hover:text-primary" onClick={() => navigate(`/ideas/${idea.id}`)}>
                          {idea.title}
                        </button>
                        <p className="mt-1 text-sm text-[#4b5563] dark:text-gray-300 line-clamp-2">{idea.description}</p>
                        <div className="mt-2 text-xs text-[#6b7280]">
                          By {idea.author?.displayName || 'Anonymous'} • {idea.viewCount ?? 0} views • {idea.uniqueViewCount ?? 0} unique • Score {idea.score ?? idea.popularityScore ?? 0}
                        </div>
                      </div>
                      <div className="flex flex-col gap-1">
                        <button className="rounded border px-2 py-1 text-xs" onClick={() => voteIdea(idea.id, 'UP')}>
                          👍 {idea.upVotesCount ?? 0}
                        </button>
                        <button className="rounded border px-2 py-1 text-xs" onClick={() => voteIdea(idea.id, 'DOWN')}>
                          👎 {idea.downVotesCount ?? 0}
                        </button>
                        <button className="rounded border px-2 py-1 text-xs" onClick={() => editIdea(idea)}>
                          Edit
                        </button>
                        {canDeleteIdeas ? (
                          <button className="rounded border border-red-300 px-2 py-1 text-xs text-red-600" onClick={() => deleteIdea(idea)}>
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
                <button
                  disabled={page <= 1}
                  className="rounded border px-3 py-1 text-sm disabled:opacity-50"
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                >
                  Previous
                </button>
                <span className="text-sm text-[#6b7280]">Page {page} / {totalPages}</span>
                <button
                  disabled={page >= totalPages}
                  className="rounded border px-3 py-1 text-sm disabled:opacity-50"
                  onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                >
                  Next
                </button>
              </div>
            ) : null}
          </div>
        </div>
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
  )
}

export default IdeaFeed

