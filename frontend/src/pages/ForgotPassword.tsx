import { type FormEvent, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../services/api'
import ThemeToggle from '../components/ThemeToggle'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [done, setDone] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    void (async () => {
      setSubmitting(true)
      setError(null)
      try {
        await api.post('/api/auth/forgot-password', { email })
        setDone(true)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Request failed')
      } finally {
        setSubmitting(false)
      }
    })()
  }

  return (
    <div className="min-h-screen bg-[#f3f4fb] dark:bg-[#0b1220] flex items-center justify-center p-4">
      <form className="w-full max-w-md rounded-xl border bg-white dark:bg-[#111827] dark:border-gray-700 p-6 space-y-4" onSubmit={onSubmit}>
        <div className="flex justify-end"><ThemeToggle /></div>
        <h1 className="text-2xl font-bold">Forgot Password</h1>
        {done ? <div className="rounded border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">If this email exists, a reset link has been sent.</div> : null}
        {error ? <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div> : null}
        <input className="h-11 w-full rounded border px-3 dark:border-gray-600 dark:bg-[#0f172a]" placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <button disabled={submitting} className="h-11 w-full rounded bg-primary text-white font-semibold disabled:opacity-60">
          {submitting ? 'Sending...' : 'Send Reset Link'}
        </button>
        <p className="text-sm text-[#6b7280]">
          Back to <Link className="text-primary" to="/login">Login</Link>
        </p>
      </form>
    </div>
  )
}

