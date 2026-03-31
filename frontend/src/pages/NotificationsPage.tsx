import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import AppShell from '../components/AppShell'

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

type NotificationTypeFilter = 'ALL' | 'IDEA_SUBMITTED' | 'IDEA_COMMENTED' | 'SYSTEM_EVENT'

type UiTab = 'ALL' | 'UNREAD' | 'SYSTEM' | 'COMMENTS' | 'IDEAS'

const NotificationsPage = () => {
  const navigate = useNavigate()
  const [items, setItems] = useState<NotificationItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [typeFilter, setTypeFilter] = useState<NotificationTypeFilter>('ALL')
  const [readFilter, setReadFilter] = useState<'ALL' | 'UNREAD' | 'READ'>('ALL')
  const [activeTab, setActiveTab] = useState<UiTab>('ALL')

  const toTimeAgo = (value?: string) => {
    if (!value) return '-'
    const date = new Date(value)
    const diffMs = Date.now() - date.getTime()
    if (Number.isNaN(diffMs) || diffMs < 0) return '-'
    const mins = Math.floor(diffMs / 60000)
    if (mins < 60) return `${Math.max(1, mins)} mins ago`
    const hours = Math.floor(mins / 60)
    if (hours < 24) return `${hours} hours ago`
    const days = Math.floor(hours / 24)
    return days === 1 ? 'Yesterday' : `${days} days ago`
  }

  const loadNotifications = useCallback(async (nextPage = page) => {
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
  }, [page, readFilter, typeFilter])

  useEffect(() => {
    void loadNotifications(1)
  }, [loadNotifications, typeFilter, readFilter])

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

  const onChangeTab = (tab: UiTab) => {
    setActiveTab(tab)
    if (tab === 'ALL') {
      setTypeFilter('ALL')
      setReadFilter('ALL')
      return
    }
    if (tab === 'UNREAD') {
      setTypeFilter('ALL')
      setReadFilter('UNREAD')
      return
    }
    if (tab === 'SYSTEM') {
      setTypeFilter('SYSTEM_EVENT')
      setReadFilter('ALL')
      return
    }
    if (tab === 'COMMENTS') {
      setTypeFilter('IDEA_COMMENTED')
      setReadFilter('ALL')
      return
    }
    setTypeFilter('IDEA_SUBMITTED')
    setReadFilter('ALL')
  }

  return (
    <AppShell>
      <main className="mx-auto w-full max-w-6xl px-3 py-4 md:px-6 md:py-6">
        <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-[#e8ebf5] bg-white px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eaf1ff] text-primary">
              <span className="material-symbols-outlined text-[18px]">search</span>
            </div>
            <input
              placeholder="Search ideas, contributors, or tags..."
              className="w-[360px] max-w-[44vw] border-0 bg-transparent text-sm text-[#64748b] outline-none"
            />
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              className="text-xs font-semibold text-primary"
              onClick={() => navigate('/submit')}
            >
              Submit Idea
            </button>
            <button type="button" className="text-[#64748b]">
              <span className="material-symbols-outlined text-[18px]">notifications</span>
            </button>
            <button type="button" className="text-[#64748b]">
              <span className="material-symbols-outlined text-[18px]">help</span>
            </button>
            <div className="h-7 w-7 rounded-full border-2 border-[#1f4ed8] bg-[#f6d6a8]" />
          </div>
        </div>

        <div className="mb-4 flex items-center justify-between">
          <div>
            <button type="button" className="text-sm font-semibold text-primary" onClick={() => navigate('/feed')}>
              ← Back to feed
            </button>
            <h1 className="mt-1 text-5xl font-extrabold tracking-tight text-[#1f2d5a]">Notifications</h1>
            <p className="mt-1 text-[17px] text-[#6b7280]">Stay updated with the latest activity on your initiatives and community engagements.</p>
          </div>
          <button type="button" className="rounded-xl bg-[#dde5ff] px-5 py-2 text-sm font-bold text-[#334f9f]" onClick={markAllRead}>
            ✓ Mark all read
          </button>
        </div>

        <section className="mb-4 rounded-xl bg-[#eef0ff] p-1">
          <div className="flex flex-wrap gap-1">
            {(['ALL', 'UNREAD', 'SYSTEM', 'COMMENTS', 'IDEAS'] as UiTab[]).map((tab) => (
              <button
                key={tab}
                type="button"
                className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                  activeTab === tab ? 'bg-white text-primary shadow-sm' : 'text-[#7c85a6] hover:bg-white/60'
                }`}
                onClick={() => onChangeTab(tab)}
              >
                {tab === 'ALL' ? 'All' : tab === 'UNREAD' ? 'Unread' : tab === 'SYSTEM' ? 'System' : tab === 'COMMENTS' ? 'Comments' : 'Ideas'}
              </button>
            ))}
          </div>
        </section>

        {error ? <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div> : null}

        <section className="rounded-2xl border border-[#e5e8f3] bg-white p-4">
          {loading ? (
            <div className="text-sm text-[#6b7280]">Loading...</div>
          ) : items.length === 0 ? (
            <div className="text-sm text-[#6b7280]">No notifications found.</div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className={`rounded-2xl border px-4 py-4 ${item.isRead ? 'border-[#edf1f7] bg-[#fbfcff]' : 'border-[#dbe3ff] bg-[#f8faff]'}`}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`mt-1 flex h-11 w-11 items-center justify-center rounded-full ${
                        item.type === 'IDEA_COMMENTED'
                          ? 'bg-[#dff0ff] text-[#2563eb]'
                          : item.type === 'SYSTEM_EVENT'
                            ? 'bg-[#f3e8ff] text-[#9333ea]'
                            : 'bg-[#e5edff] text-primary'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        {item.type === 'IDEA_COMMENTED' ? 'chat' : item.type === 'SYSTEM_EVENT' ? 'stars' : 'workspace_premium'}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <p className="truncate text-[18px] font-bold text-[#1f2d5a]">{item.title}</p>
                        <span className="rounded-md bg-[#eef1ff] px-2 py-1 text-xs font-semibold text-[#7c85a6]">{toTimeAgo(item.createdAt)}</span>
                      </div>
                      <p className="mt-1 text-[15px] text-[#64748b] line-clamp-2">{item.message}</p>
                      <div className="mt-3 flex items-center gap-2">
                        <button type="button" className="rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-white" onClick={() => markReadAndOpen(item)}>
                          View
                        </button>
                        {!item.isRead ? (
                          <button
                            type="button"
                            className="rounded-lg bg-[#e6ebf8] px-3 py-1.5 text-xs font-bold text-[#4b5f95]"
                            onClick={() => markReadAndOpen(item)}
                          >
                            Mark as read
                          </button>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-5 flex items-center justify-center">
            <button
              type="button"
              className="rounded-xl border border-[#e4e7f2] bg-white px-6 py-2 text-sm font-semibold text-[#64748b] disabled:opacity-50"
              disabled={page >= totalPages}
              onClick={() => void loadNotifications(page + 1)}
            >
              Load older notifications
            </button>
          </div>
        </section>
      </main>
    </AppShell>
  )
}

export default NotificationsPage
