import type { ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { clearAuthSession, getAuthUser } from '../utils/auth'
import ThemeToggle from './ThemeToggle'

type AppShellProps = {
  children: ReactNode
}

function NavItem({
  label,
  icon,
  isActive,
  onClick,
}: {
  label: string
  icon: string
  isActive: boolean
  onClick: () => void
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
    </button>
  )
}

export default function AppShell({ children }: AppShellProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const user = getAuthUser()

  const role = user?.role
  const canViewCategories = role === 'QA_MANAGER'
  const canViewAnalytics = role === 'ADMIN' || role === 'QA_MANAGER'
  const canViewExport = role === 'QA_MANAGER'
  const isAdmin = role === 'ADMIN'

  const isActive = (to: string) => location.pathname === to || location.pathname.startsWith(`${to}/`)

  return (
    <div className="flex min-h-screen bg-background-light text-[#111318] font-display dark:bg-[#0b1220] dark:text-gray-100">
      <aside className="hidden w-64 flex-none flex-col border-r border-[#dbdfe6] dark:border-gray-800 bg-white dark:bg-[#111827] md:flex">
        <div className="flex flex-1 flex-col p-4">
          <div className="flex items-center gap-3 px-1">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-white">
              <span className="material-symbols-outlined text-[22px]">lightbulb</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[15px] font-bold leading-tight">UniIdeas</span>
              <span className="text-[11px] text-[#6b7280]">UniIdeas</span>
            </div>
          </div>

          <nav className="mt-6 space-y-1 text-[13px]">
            <NavItem
              label="Idea Feed"
              icon="dashboard"
              isActive={isActive('/feed')}
              onClick={() => navigate('/feed')}
            />
            <NavItem
              label="Submit Idea"
              icon="add_circle"
              isActive={isActive('/submit')}
              onClick={() => navigate('/submit')}
            />
            <NavItem
              label="My Profile"
              icon="person"
              isActive={isActive('/profile')}
              onClick={() => navigate('/profile')}
            />

            <NavItem
              label="Notifications"
              icon="notifications"
              isActive={isActive('/notifications')}
              onClick={() => navigate('/notifications')}
            />

            {canViewCategories ? (
              <NavItem
                label="Categories"
                icon="apartment"
                isActive={isActive('/categories')}
                onClick={() => navigate('/categories')}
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
                label="Admin Config"
                icon="settings"
                isActive={isActive('/admin/config')}
                onClick={() => navigate('/admin/config')}
              />
            ) : null}
          </nav>

          <div className="mt-auto">
            <div className="mt-4 rounded-xl bg-[#f9fafb] px-3 py-3 text-[12px] dark:bg-[#0f172a]">
              <p className="text-[11px] font-semibold text-[#6b7280]">{user?.displayName || 'User'}</p>
              <p className="text-[11px] text-[#9ca3af]">{user?.role || 'STAFF'}</p>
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

