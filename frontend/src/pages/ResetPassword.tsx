import { type FormEvent, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import ThemeToggle from '../components/ThemeToggle'

export default function ResetPassword() {
  const location = useLocation()
  const navigate = useNavigate()
  const token = useMemo(() => new URLSearchParams(location.search).get('token') || '', [location.search])
  const [newPassword, setNewPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    void (async () => {
      setSubmitting(true)
      setError(null)
      try {
        await api.post('/api/auth/reset-password', { token, newPassword })
        navigate('/login')
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Reset failed')
      } finally {
        setSubmitting(false)
      }
    })()
  }

  return (
    <div className="min-h-screen bg-[#f3f4fb] dark:bg-[#0b1220] flex items-center justify-center p-4">
      <form className="w-full max-w-md rounded-xl border bg-white dark:bg-[#111827] dark:border-gray-700 p-6 space-y-4" onSubmit={onSubmit}>
        <div className="flex justify-end"><ThemeToggle /></div>
        <h1 className="text-2xl font-bold">Reset Password</h1>
        {error ? <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div> : null}
        {!token ? <div className="rounded border border-yellow-200 bg-yellow-50 px-3 py-2 text-sm text-yellow-700">Missing reset token.</div> : null}
        <input className="h-11 w-full rounded border px-3 dark:border-gray-600 dark:bg-[#0f172a]" placeholder="New password" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
        <button disabled={submitting || !token} className="h-11 w-full rounded bg-primary text-white font-semibold disabled:opacity-60">
          {submitting ? 'Updating...' : 'Update Password'}
        </button>
        <p className="text-sm text-[#6b7280]">
          Back to <Link className="text-primary" to="/login">Login</Link>
        </p>
      </form>
    </div>
  )
}

