import { type FormEvent, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import AuthLayout from '../components/AuthLayout'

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
    <AuthLayout title="Reset Password">
      <form className="space-y-4" onSubmit={onSubmit}>
        {error ? <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div> : null}
        {!token ? <div className="rounded border border-yellow-200 bg-yellow-50 px-3 py-2 text-sm text-yellow-700">Missing reset token.</div> : null}
        <input
          className="h-12 w-full rounded-lg border border-[#dbdfe6] bg-white px-[15px] text-base text-[#111318] focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-gray-600 dark:bg-gray-800 dark:text-white placeholder:text-[#616f89]"
          placeholder="New password"
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          required
        />
        <button
          disabled={submitting || !token}
          className="flex h-12 w-full cursor-pointer items-center justify-center overflow-hidden rounded-lg bg-primary px-5 text-base font-bold text-white shadow-md transition-all hover:bg-blue-700 hover:shadow-lg active:scale-[0.98] disabled:opacity-60 disabled:hover:bg-primary"
        >
          {submitting ? 'Updating...' : 'Update Password'}
        </button>
        <p className="text-sm text-[#6b7280]">
          Back to <Link className="text-primary" to="/login">Login</Link>
        </p>
      </form>
    </AuthLayout>
  )
}

