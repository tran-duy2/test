import { useEffect, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { clearAuthSession, getAuthUser } from '../utils/auth'
import { api } from '../services/api'
import ThemeToggle from './ThemeToggle'

type AppShellProps = {
  children: ReactNode
}

function NavItem({
  label,
  icon,
  isActive,
  onClick,
  badgeCount,
}: {
  label: string
  icon: string
  isActive: boolean
  onClick: () => void
  badgeCount?: number
}) {
  return (
    <button
      type="button"
      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[13px] ${
        isActive
          ? 'border border-primary/30 bg-primary/10 text-primary'
          : 'text-[#6b7280] hover:bg-[#f3f4f6] dark:hover:bg-[#1f2937]'
      }`}
      onClick={onClick}
      aria-current={isActive ? 'page' : undefined}
      aria-label={label}
    >
      <span className="material-symbols-outlined text-[18px]">{icon}</span>
      <span className="truncate">{label}</span>
      {typeof badgeCount === 'number' && badgeCount > 0 ? (
        <span className="ml-auto inline-flex min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1.5 py-0.5 text-[11px] font-semibold text-white">
          {badgeCount > 99 ? '99+' : badgeCount}
        </span>
      ) : null}
    </button>
  )
}

export default function AppShell({ children }: AppShellProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const user = getAuthUser()

  const role = user?.role
  const [unreadNotifications, setUnreadNotifications] = useState(0)
  const canViewCategories = role === 'QA_MANAGER'
  const canViewAnalytics = role === 'ADMIN' || role === 'QA_MANAGER'
  const canViewExport = role === 'ADMIN' || role === 'QA_MANAGER'
  const isAdmin = role === 'ADMIN'
  const isStaff = role === 'STAFF'
  const isDepartmentScopedRole = role === 'STAFF' || role === 'QA_COORDINATOR'
  const canSubmitIdea = role !== 'ADMIN' && role !== 'QA_MANAGER' && role !== 'QA_COORDINATOR'

  const isActive = (to: string) => location.pathname === to || location.pathname.startsWith(`${to}/`)
  const userInitial = (user?.displayName || user?.email || 'U').trim().charAt(0).toUpperCase()

  useEffect(() => {
    let isCancelled = false

    const fetchUnreadCount = async () => {
      try {
        const response = await api.get<{ data?: { unreadCount?: number } }>('/api/notifications/unread-count')
        if (isCancelled) return
        setUnreadNotifications(Math.max(0, Number(response?.data?.unreadCount ?? 0)))
      } catch {
        if (!isCancelled) {
          setUnreadNotifications(0)
        }
      }
    }

    void fetchUnreadCount()
    const intervalId = window.setInterval(() => {
      void fetchUnreadCount()
    }, 30000)

    return () => {
      isCancelled = true
      window.clearInterval(intervalId)
    }
  }, [location.pathname])

  return (
    <div className="flex h-screen overflow-hidden bg-background-light text-[#111318] font-display dark:bg-[#0b1220] dark:text-gray-100">
      <aside className="hidden h-screen w-64 flex-none flex-col overflow-y-auto border-r border-[#dbdfe6] dark:border-gray-800 bg-white dark:bg-[#111827] md:flex">
        <div className="flex flex-1 flex-col p-4">
          <div className="flex items-center gap-3 px-1">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-white">
              <span className="material-symbols-outlined text-[22px]">lightbulb</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[15px] font-bold leading-tight">UniIdeas</span>
              <span className="text-[11px] text-[#6b7280]">Idea Management System</span>
            </div>
          </div>

          <nav className="mt-6 space-y-1 text-[13px]">
            <NavItem
              label="Idea Feed"
              icon="dashboard"
              isActive={isActive('/feed')}
              onClick={() => navigate('/feed')}
            />
            {canSubmitIdea ? (
              <NavItem
                label="Submit Idea"
                icon="add_circle"
                isActive={isActive('/ideas/new')}
                onClick={() => navigate('/ideas/new')}
              />
            ) : null}
            {isStaff ? (
              <NavItem
                label="My Ideas"
                icon="description"
                isActive={isActive('/my-ideas')}
                onClick={() => navigate('/my-ideas')}
              />
            ) : null}
            {canViewAnalytics ? (
              <NavItem
                label="Analytics"
                icon="insights"
                isActive={isActive('/analytics')}
                onClick={() => navigate('/analytics')}
              />
            ) : null}
            {canViewCategories ? (
              <NavItem
                label="Categories"
                icon="apartment"
                isActive={isActive('/categories')}
                onClick={() => navigate('/categories')}
              />
            ) : null}

            {canViewExport ? (
              <NavItem
                label="Exports"
                icon="download"
                isActive={isActive('/reports/export')}
                onClick={() => navigate('/reports/export')}
              />
            ) : null}

            {isAdmin ? (
              <NavItem
                label="Moderation Queue"
                icon="gavel"
                isActive={isActive('/admin/moderation-queue')}
                onClick={() => navigate('/admin/moderation-queue')}
              />
            ) : null}
            {isAdmin ? (
              <NavItem
                label="Department Mgmt"
                icon="apartment"
                isActive={isActive('/admin/departments')}
                onClick={() => navigate('/admin/departments')}
              />
            ) : null}
            {isAdmin ? (
              <NavItem
                label="User Management"
                icon="groups"
                isActive={location.pathname === '/admin/users'}
                onClick={() => navigate('/admin/users')}
              />
            ) : null}
            {isAdmin ? (
              <NavItem
                label="Create Account"
                icon="person_add"
                isActive={isActive('/admin/users/create')}
                onClick={() => navigate('/admin/users/create')}
              />
            ) : null}
            {isAdmin ? (
              <NavItem
                label="Academic Years"
                icon="calendar_month"
                isActive={isActive('/admin/academic-years')}
                onClick={() => navigate('/admin/academic-years')}
              />
            ) : null}
            {isAdmin ? (
              <NavItem
                label="System Config"
                icon="settings"
                isActive={isActive('/admin/config')}
                onClick={() => navigate('/admin/config')}
              />
            ) : null}
          </nav>

          <div className="mt-auto">
            <div className="mt-4 rounded-xl bg-[#f9fafb] px-3 py-3 dark:bg-[#0f172a]">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/15 text-sm font-bold text-primary">
                  {userInitial}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[12px] font-semibold text-[#4b5563] dark:text-gray-200">{user?.displayName || 'User'}</p>
                  <p className="text-[11px] text-[#9ca3af]">{user?.role || 'STAFF'}</p>
                  {isDepartmentScopedRole ? (
                    <p className="truncate text-[10px] text-[#94a3b8]">
                      Department: {user?.departmentName || 'N/A'}
                    </p>
                  ) : null}
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  className="rounded-md border border-[#dbe1ef] bg-white px-2 py-1.5 text-[11px] font-semibold text-[#334155] hover:bg-[#f3f4f6] dark:border-gray-700 dark:bg-[#111827] dark:text-gray-200 dark:hover:bg-[#1f2937]"
                  onClick={() => navigate('/profile')}
                >
                  My Profile
                </button>
                <button
                  type="button"
                  className={`flex items-center justify-between rounded-md border px-2 py-1.5 text-[11px] font-semibold ${
                    isActive('/notifications')
                      ? 'border-primary/30 bg-primary/10 text-primary'
                      : 'border-[#dbe1ef] bg-white text-[#334155] hover:bg-[#f3f4f6] dark:border-gray-700 dark:bg-[#111827] dark:text-gray-200 dark:hover:bg-[#1f2937]'
                  }`}
                  onClick={() => navigate('/notifications')}
                >
                  <span>Notifications</span>
                  {unreadNotifications > 0 ? (
                    <span className="inline-flex min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] text-white">
                      {unreadNotifications > 99 ? '99+' : unreadNotifications}
                    </span>
                  ) : null}
                </button>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              <ThemeToggle />
              <button
                type="button"
                className="w-full rounded-lg border border-[#d1d5db] bg-white px-3 py-2 text-[13px] font-semibold text-[#111318] hover:bg-[#f3f4f6] dark:border-gray-700 dark:bg-[#111827] dark:text-white dark:hover:bg-[#1f2937]"
                onClick={() => {
                  clearAuthSession()
                  navigate('/login')
                }}
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex-1 overflow-y-auto">
        <div className="md:hidden sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-[#dbdfe6] bg-white px-3 py-2 dark:border-gray-800 dark:bg-[#111827]">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
              <span className="material-symbols-outlined text-[18px]">lightbulb</span>
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-[13px] font-bold">UniIdeas</span>
              <span className="text-[11px] text-[#6b7280]">{user?.role || 'STAFF'}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              className="rounded-lg border border-[#d1d5db] bg-white px-3 py-2 text-[12px] font-semibold text-[#111318] hover:bg-[#f3f4f6] dark:border-gray-700 dark:bg-[#111827] dark:text-white dark:hover:bg-[#1f2937]"
              onClick={() => {
                clearAuthSession()
                navigate('/login')
              }}
            >
              Logout
            </button>
          </div>
        </div>

        {children}
      </div>
    </div>
  )
}
