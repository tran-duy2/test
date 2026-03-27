import { type FormEvent, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import { clearAuthSession, getAuthUser, setAuthSession, type AuthUser } from '../utils/auth'
import ThemeToggle from '../components/ThemeToggle'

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
    <div className="min-h-screen bg-[#f3f4fb] dark:bg-[#0b1220] p-4">
      <div className="mx-auto max-w-xl rounded-xl border bg-white dark:bg-[#111827] dark:border-gray-700 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">My Profile</h1>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button className="rounded border px-3 py-1 text-sm" onClick={() => navigate('/feed')}>Back</button>
          </div>
        </div>
        {error ? <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div> : null}
        <div className="text-sm text-[#6b7280]">Email: {user?.email || '-'}</div>
        <div className="text-sm text-[#6b7280]">Role: {user?.role || '-'}</div>
        <form className="space-y-3" onSubmit={onSubmit}>
          <input className="h-11 w-full rounded border px-3 dark:border-gray-600 dark:bg-[#0f172a]" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Display name" />
          <input className="h-11 w-full rounded border px-3 dark:border-gray-600 dark:bg-[#0f172a]" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} placeholder="Current password (if changing password)" />
          <input className="h-11 w-full rounded border px-3 dark:border-gray-600 dark:bg-[#0f172a]" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="New password (optional)" />
          <button disabled={saving} className="h-11 w-full rounded bg-primary text-white font-semibold disabled:opacity-60">
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
        <button
          className="h-10 w-full rounded border"
          onClick={() => {
            clearAuthSession()
            navigate('/login')
          }}
        >
          Logout
        </button>
      </div>
    </div>
  )
}

