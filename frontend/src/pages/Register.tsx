import { type FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import { setAuthSession, type AuthUser } from '../utils/auth'
import ThemeToggle from '../components/ThemeToggle'

export default function Register() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    void (async () => {
      setSubmitting(true)
      setError(null)
      try {
        const result = await api.post<{
          accessToken: string
          user: AuthUser
        }>('/api/auth/register', { email, displayName, password })
        setAuthSession(result.accessToken, result.user)
        navigate('/feed')
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Register failed')
      } finally {
        setSubmitting(false)
      }
    })()
  }

  return (
    <div className="min-h-screen bg-[#f3f4fb] dark:bg-[#0b1220] flex items-center justify-center p-4">
      <form className="w-full max-w-md rounded-xl border bg-white dark:bg-[#111827] dark:border-gray-700 p-6 space-y-4" onSubmit={onSubmit}>
        <div className="flex justify-end"><ThemeToggle /></div>
        <h1 className="text-2xl font-bold">Create Account</h1>
        {error ? <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div> : null}
        <input className="h-11 w-full rounded border px-3 dark:border-gray-600 dark:bg-[#0f172a]" placeholder="Display name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} required />
        <input className="h-11 w-full rounded border px-3 dark:border-gray-600 dark:bg-[#0f172a]" placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input className="h-11 w-full rounded border px-3 dark:border-gray-600 dark:bg-[#0f172a]" placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button disabled={submitting} className="h-11 w-full rounded bg-primary text-white font-semibold disabled:opacity-60">
          {submitting ? 'Creating...' : 'Register'}
        </button>
        <p className="text-sm text-[#6b7280]">
          Already have an account? <Link className="text-primary" to="/login">Login</Link>
        </p>
      </form>
    </div>
  )
}

