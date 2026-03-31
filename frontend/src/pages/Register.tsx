import { type FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import { setAuthSession, type AuthUser } from '../utils/auth'
import AuthLayout from '../components/AuthLayout'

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
    <AuthLayout title="Create Account">
      <form className="space-y-4" onSubmit={onSubmit}>
        {error ? <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div> : null}
        <input
          className="h-12 w-full rounded-lg border border-[#dbdfe6] bg-white px-[15px] text-base text-[#111318] focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-gray-600 dark:bg-gray-800 dark:text-white placeholder:text-[#616f89]"
          placeholder="Display name"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          required
        />
        <input
          className="h-12 w-full rounded-lg border border-[#dbdfe6] bg-white px-[15px] text-base text-[#111318] focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-gray-600 dark:bg-gray-800 dark:text-white placeholder:text-[#616f89]"
          placeholder="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          className="h-12 w-full rounded-lg border border-[#dbdfe6] bg-white px-[15px] text-base text-[#111318] focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-gray-600 dark:bg-gray-800 dark:text-white placeholder:text-[#616f89]"
          placeholder="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button
          disabled={submitting}
          className="flex h-12 w-full cursor-pointer items-center justify-center overflow-hidden rounded-lg bg-primary px-5 text-base font-bold text-white shadow-md transition-all hover:bg-blue-700 hover:shadow-lg active:scale-[0.98] disabled:opacity-60 disabled:hover:bg-primary"
        >
          {submitting ? 'Creating...' : 'Register'}
        </button>
        <p className="text-sm text-[#6b7280]">
          Already have an account? <Link className="text-primary" to="/login">Login</Link>
        </p>
      </form>
    </AuthLayout>
  )
}

