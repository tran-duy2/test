import { type FormEvent, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import { getAuthUser, setAuthSession, type AuthUser } from '../utils/auth'
import AppShell from '../components/AppShell'

export default function Profile() {
  const navigate = useNavigate()
  const [user, setUser] = useState<AuthUser | null>(getAuthUser())
  const [displayName, setDisplayName] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    void (async () => {
      try {
        const me = await api.get<{ data: AuthUser }>('/api/auth/me')
        setUser(me.data)
        setDisplayName(me.data.displayName || '')
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Cannot load profile')
      }
    })()
  }, [])

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    void (async () => {
      setSaving(true)
      setError(null)
      try {
        const payload: Record<string, string> = { displayName }
        if (newPassword) {
          payload.currentPassword = currentPassword
          payload.newPassword = newPassword
        }
        const result = await api.patch<{ data: AuthUser }>('/api/auth/me', payload)
        const token = localStorage.getItem('accessToken')
        if (token) setAuthSession(token, result.data)
        setUser(result.data)
        setCurrentPassword('')
        setNewPassword('')
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Update failed')
      } finally {
        setSaving(false)
      }
    })()
  }

  return (
    <AppShell>
      <main className="mx-auto w-full max-w-6xl px-3 py-4 md:px-6 md:py-8">
        <div className="mb-4 flex items-center gap-3">
          <button
            type="button"
            className="flex h-8 w-8 items-center justify-center rounded-full border bg-white text-[#64748b]"
            onClick={() => navigate('/feed')}
          >
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          </button>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#94a3b8]">Settings / Profile</p>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#1e293b]">Identity Hub</h1>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.8fr_1fr]">
          <section className="rounded-3xl border border-[#e5e7ef] bg-white p-5 shadow-sm">
            {error ? (
              <div className="mb-3 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
            ) : null}

            <div className="grid gap-4 md:grid-cols-[1fr_2fr]">
              <div className="flex h-36 w-36 items-center justify-center rounded-3xl bg-gradient-to-br from-[#19406b] to-[#2b6cb0] text-4xl font-extrabold text-white shadow-md">
                {(displayName || user?.displayName || 'U').slice(0, 1).toUpperCase()}
              </div>
              <div className="pt-2">
                <h2 className="text-4xl font-extrabold leading-tight text-[#1e293b]">{displayName || user?.displayName || 'User'}</h2>
                <p className="mt-1 text-lg text-[#64748b]">{user?.email || '-'}</p>
                <span className="mt-3 inline-flex rounded-full bg-[#eaf1ff] px-4 py-1 text-[11px] font-bold uppercase tracking-wide text-[#2563eb]">
                  Role: {user?.role || '-'}
                </span>
              </div>
            </div>

            <form className="mt-6 space-y-4" onSubmit={onSubmit}>
              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-[#9ca3af]">Full Name</p>
                  <input
                    className="h-12 w-full rounded-xl border border-[#e2e8f0] bg-[#fbfcff] px-4 text-[15px]"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Display name"
                  />
                </div>
                <div>
                  <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-[#9ca3af]">Work Email</p>
                  <input
                    className="h-12 w-full rounded-xl border border-[#e2e8f0] bg-[#f8fafc] px-4 text-[15px] text-[#64748b]"
                    value={user?.email || ''}
                    disabled
                    readOnly
                  />
                </div>
              </div>

              <div className="border-t border-[#eef2f7] pt-4">
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-[#9ca3af]">Security Update</p>
                <div className="grid gap-3 md:grid-cols-2">
                  <div>
                    <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-[#9ca3af]">Current Password</p>
                    <input
                      className="h-12 w-full rounded-xl border border-[#e2e8f0] bg-[#fbfcff] px-4 text-[15px]"
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Enter current password"
                    />
                  </div>
                  <div>
                    <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-[#9ca3af]">New Password</p>
                    <input
                      className="h-12 w-full rounded-xl border border-[#e2e8f0] bg-[#fbfcff] px-4 text-[15px]"
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <p className="text-xs text-[#94a3b8]">Last updated just now. Profile visibility is set to Organizational.</p>
                <button
                  disabled={saving}
                  className="h-11 rounded-xl bg-primary px-6 text-sm font-bold text-white shadow-md disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            </form>
          </section>

          <div className="space-y-4">
            <section className="rounded-3xl border border-[#e5e7ef] bg-white p-5 shadow-sm">
              <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-[#eaf1ff] text-primary">
                <span className="material-symbols-outlined text-[18px]">shield</span>
              </div>
              <h3 className="text-xl font-bold text-[#1e293b]">Two-Factor Auth</h3>
              <p className="mt-1 text-sm text-[#64748b]">Add an extra security layer for your account.</p>
              <div className="mt-4 rounded-xl border border-[#e2e8f0] bg-[#fbfcff] p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#9ca3af]">Status</p>
                <div className="mt-1 flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#f97316]">Inactive</span>
                  <button type="button" className="rounded-lg bg-[#eaf1ff] px-3 py-1 text-xs font-bold text-primary">Enable</button>
                </div>
              </div>
            </section>

            <section className="rounded-3xl border border-[#e5e7ef] bg-white p-5 shadow-sm">
              <h3 className="text-xl font-bold text-[#1e293b]">Preferences</h3>
              <div className="mt-3 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[#475569]">Newsletter</span>
                  <span className="h-6 w-11 rounded-full bg-primary" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[#475569]">Activity Reports</span>
                  <span className="h-6 w-11 rounded-full bg-[#e2e8f0]" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[#475569]">Beta Features</span>
                  <span className="h-6 w-11 rounded-full bg-primary" />
                </div>
              </div>
            </section>

            <section className="rounded-3xl border border-[#fde2e2] bg-[#fff8f8] p-5">
              <h3 className="text-sm font-bold uppercase tracking-wide text-[#ef4444]">Danger Zone</h3>
              <p className="mt-1 text-sm text-[#9f1239]">Permanently delete your portal account and associated data.</p>
              <button type="button" className="mt-3 rounded-xl border border-[#fecaca] bg-white px-4 py-2 text-xs font-bold text-[#ef4444]">
                Deactivate Account
              </button>
            </section>
          </div>
        </div>
      </main>
    </AppShell>
  )
}

