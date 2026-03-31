import { type FormEvent, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../services/api'
import AuthLayout from '../components/AuthLayout'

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
    <AuthLayout title="Forgot Password">
      <form className="space-y-4" onSubmit={onSubmit}>
        {done ? <div className="rounded border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">If this email exists, a reset link has been sent.</div> : null}
        {error ? <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div> : null}
        <input
          className="h-12 w-full rounded-lg border border-[#dbdfe6] bg-white px-[15px] text-base text-[#111318] focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-gray-600 dark:bg-gray-800 dark:text-white placeholder:text-[#616f89]"
          placeholder="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <button
          disabled={submitting}
          className="flex h-12 w-full cursor-pointer items-center justify-center overflow-hidden rounded-lg bg-primary px-5 text-base font-bold text-white shadow-md transition-all hover:bg-blue-700 hover:shadow-lg active:scale-[0.98] disabled:opacity-60 disabled:hover:bg-primary"
        >
          {submitting ? 'Sending...' : 'Send Reset Link'}
        </button>
        <p className="text-sm text-[#6b7280]">
          Back to <Link className="text-primary" to="/login">Login</Link>
        </p>
      </form>
    </AuthLayout>
  )
}

