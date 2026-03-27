import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import ThemeToggle from '../components/ThemeToggle'

type NotificationItem = {
  id: string
  type: string
  title: string
  message: string
  link?: string | null
  isRead: boolean
  createdAt?: string
}

type ApiListResponse<T> = {
  data: T[]
  meta?: { page?: number; totalPages?: number; total?: number; limit?: number }
}

const NOTIFICATION_TYPES = ['ALL', 'IDEA_SUBMITTED', 'IDEA_COMMENTED', 'SYSTEM_EVENT'] as const
type NotificationTypeFilter = typeof NOTIFICATION_TYPES[number]

const TYPE_BADGE_CLASS: Record<string, string> = {
  IDEA_SUBMITTED: 'bg-blue-100 text-blue-700',
  IDEA_COMMENTED: 'bg-emerald-100 text-emerald-700',
  SYSTEM_EVENT: 'bg-amber-100 text-amber-700',
}

const NotificationsPage = () => {
  const navigate = useNavigate()
  const [items, setItems] = useState<NotificationItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [typeFilter, setTypeFilter] = useState<NotificationTypeFilter>('ALL')
  const [readFilter, setReadFilter] = useState<'ALL' | 'UNREAD' | 'READ'>('ALL')

  const loadNotifications = async (nextPage = page) => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams()
      params.set('page', String(nextPage))
      params.set('limit', '12')
      if (typeFilter !== 'ALL') params.set('type', typeFilter)
      if (readFilter === 'UNREAD') params.set('isRead', 'false')
      if (readFilter === 'READ') params.set('isRead', 'true')

      const res = await api.get<ApiListResponse<NotificationItem>>(`/api/notifications?${params.toString()}`)
      setItems(Array.isArray(res?.data) ? res.data : [])
      setPage(Math.max(1, Number(res?.meta?.page ?? nextPage)))
      setTotalPages(Math.max(1, Number(res?.meta?.totalPages ?? 1)))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load notifications')
      setItems([])
      setTotalPages(1)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadNotifications(1)
  }, [typeFilter, readFilter])

  const markReadAndOpen = (item: NotificationItem) => {
    void (async () => {
      try {
        if (!item.isRead) {
          await api.patch(`/api/notifications/${item.id}/read`, {})
        }
      } catch {
        // ignore
      } finally {
        if (item.link) navigate(item.link)
        await loadNotifications(page)
      }
    })()
  }

  const markAllRead = () => {
    void (async () => {
      try {
        await api.patch('/api/notifications/read-all', {})
        await loadNotifications(page)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to mark all as read')
      }
    })()
  }

  return (
    <div className="min-h-screen bg-background-light px-3 py-5 text-[#111318] font-display dark:bg-[#0b1220] dark:text-gray-100 md:px-4 md:py-8">
      <main className="mx-auto max-w-4xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button className="rounded border px-3 py-1 text-sm" onClick={() => navigate('/feed')}>Back to feed</button>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button className="rounded border px-3 py-1 text-sm" onClick={markAllRead}>Mark all read</button>
          </div>
        </div>

        <header>
          <h1 className="text-2xl font-bold">Notifications</h1>
          <p className="text-sm text-[#6b7280] dark:text-gray-400">Track idea submissions, comments, and system events.</p>
        </header>

        <section className="rounded-xl border bg-white p-4 dark:border-gray-700 dark:bg-[#111827]">
          <div className="flex flex-wrap gap-2">
            <select className="rounded border px-2 py-1 text-sm" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value as NotificationTypeFilter)}>
              {NOTIFICATION_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
            </select>
            <select className="rounded border px-2 py-1 text-sm" value={readFilter} onChange={(e) => setReadFilter(e.target.value as 'ALL' | 'UNREAD' | 'READ')}>
              <option value="ALL">ALL</option>
              <option value="UNREAD">UNREAD</option>
              <option value="READ">READ</option>
            </select>
          </div>
        </section>

        {error ? <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div> : null}

        <section className="rounded-xl border bg-white p-4 dark:border-gray-700 dark:bg-[#111827]">
          {loading ? (
            <div className="text-sm text-[#6b7280]">Loading...</div>
          ) : items.length === 0 ? (
            <div className="text-sm text-[#6b7280]">No notifications found.</div>
          ) : (
            <div className="space-y-2">
              {items.map((item) => (
                <button
                  key={item.id}
                  className={`w-full rounded border px-3 py-2 text-left hover:bg-[#f8fafc] ${item.isRead ? 'bg-white' : 'bg-[#eff6ff]'}`}
                  onClick={() => markReadAndOpen(item)}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${TYPE_BADGE_CLASS[item.type] || 'bg-gray-100 text-gray-700'}`}>
                      {item.type}
                    </div>
                    <div className="text-xs text-[#9ca3af]">{item.createdAt ? new Date(item.createdAt).toLocaleString() : '-'}</div>
                  </div>
                  <div className="mt-1 font-semibold">{item.title}</div>
                  <div className="text-sm text-[#4b5563]">{item.message}</div>
                </button>
              ))}
            </div>
          )}

          <div className="mt-4 flex items-center justify-end gap-2">
            <button className="rounded border px-3 py-1 text-sm disabled:opacity-50" disabled={page <= 1} onClick={() => void loadNotifications(page - 1)}>
              Previous
            </button>
            <span className="text-sm text-[#6b7280]">Page {page} / {totalPages}</span>
            <button className="rounded border px-3 py-1 text-sm disabled:opacity-50" disabled={page >= totalPages} onClick={() => void loadNotifications(page + 1)}>
              Next
            </button>
          </div>
        </section>
      </main>
    </div>
  )
}

export default NotificationsPage
