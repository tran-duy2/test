import type { CSSProperties, FormEvent } from 'react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import { setAuthSession, type AuthUser } from '../utils/auth'
import ThemeToggle from '../components/ThemeToggle'

const bodyStyle: CSSProperties = {
  ['--checkbox-tick-svg' as string]:
    "url('data:image/svg+xml,%3csvg viewBox=%270 0 16 16%27 fill=%27rgb(255,255,255)%27 xmlns=%27http://www.w3.org/2000/svg%27%3e%3cpath d=%27M12.207 4.793a1 1 0 010 1.414l-5 5a1 1 0 01-1.414 0l-2-2a1 1 0 011.414-1.414L6.5 9.086l4.293-4.293a1 1 0 011.414 0z%27/%3e%3c/svg%3e')",
}

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const demoAccounts = [
    { role: 'ADMIN', email: 'admin@uni.edu', password: 'Admin@123456' },
    { role: 'QA_MANAGER', email: 'qa.manager@uni.edu', password: 'Admin@123456' },
    { role: 'QA_COORDINATOR', email: 'qa.coordinator.it@uni.edu', password: 'Admin@123456' },
    { role: 'STAFF', email: 'staff.academic@uni.edu', password: 'Admin@123456' },
  ]

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    void (async () => {
      setSubmitting(true)
      setError(null)
      try {
        const result = await api.post<{
          accessToken: string
          tokenType: string
          expiresIn: number
          user: AuthUser
        }>('/api/auth/login', { email, password })

        setAuthSession(result.accessToken, result.user)
        navigate('/feed')
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Login failed'
        setError(message)
      } finally {
        setSubmitting(false)
      }
    })()
  }

  return (
    <div
      className="font-display text-[#111318] bg-background-light dark:bg-background-dark dark:text-white overflow-x-hidden overflow-y-auto antialiased flex flex-col min-h-screen"
      style={bodyStyle}
    >
      <div className="relative flex w-full min-h-screen flex-col">
        {/* Background Image & Overlay */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-primary/20 mix-blend-multiply z-10" />
          <div className="absolute inset-0 bg-black/40 z-10" />
          <div
            className="h-full w-full bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage:
                'url(\"https://lh3.googleusercontent.com/aida-public/AB6AXuDBLE9TZBlp3D4dF3FiS0vx8CHb0D33Ln_bQCeMdO7mRIoKh7r0WxKxyeB55QU6yiD9hdz3yJab4jnZvJRr2bBk-r8zisYT_-sbv6k4T57W2hTbBG_TGJx-vaI7SqkfRz8NBGR0u3GFrqhailPkyyOTwHu9Iv3Nr1HoAHyzSjA3Njzr5lxqgkJtUCDKbIGytZX8hqwYS7mwAi86mkGSrY5hP90TSAe7J-M1Wsxn3wtIZTzvidIRDIxDZURLrhbSmj-_JH-6KmcIdqR8\")',
            }}
            aria-hidden="true"
          />
        </div>

        {/* Layout Container */}
        <div className="relative z-20 flex flex-1 flex-col items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
          {/* Login Card */}
          <div className="w-full max-w-[480px] bg-white dark:bg-[#1a202c] rounded-xl shadow-2xl overflow-hidden ring-1 ring-black/5">
            <div className="p-8 sm:p-10">
              <div className="mb-3 flex justify-end">
                <ThemeToggle />
              </div>
              {/* Header Section */}
              <div className="flex flex-col items-center text-center mb-8 space-y-2">
                <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary mb-2">
                  <span className="material-symbols-outlined" style={{ fontSize: 36 }}>
                    school
                  </span>
                </div>
                <h1 className="text-3xl font-bold tracking-tight text-[#111318] dark:text-white">
                  Sign in to UniIdeas
                </h1>
                <p className="text-[#616f89] dark:text-gray-400 text-base font-normal max-w-xs mx-auto">
                  Manage and submit your improvement ideas.
                </p>
              </div>

              {/* Login Form */}
              <form className="space-y-6" method="POST" onSubmit={handleSubmit}>
                {error && (
                  <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                  </div>
                )}
                {/* Email Input */}
                <div className="flex flex-col gap-2">
                  <label
                    className="text-[#111318] dark:text-gray-200 text-sm font-medium leading-normal"
                    htmlFor="email"
                  >
                    Institutional Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="user@university.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-[#111318] dark:text-white focus:outline-0 focus:ring-2 focus:ring-primary/20 border border-[#dbdfe6] dark:border-gray-600 bg-white dark:bg-gray-800 focus:border-primary h-12 placeholder:text-[#616f89] px-[15px] text-base font-normal leading-normal transition-colors"
                  />
                </div>

                {/* Password Input */}
                <div className="flex flex-col gap-2">
                  <label
                    className="text-[#111318] dark:text-gray-200 text-sm font-medium leading-normal"
                    htmlFor="password"
                  >
                    Password
                  </label>
                  <div className="flex w-full flex-1 items-stretch rounded-lg group focus-within:ring-2 focus-within:ring-primary/20 transition-shadow">
                    <input
                      id="password"
                      name="password"
                      type="password"
                      autoComplete="current-password"
                      required
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-l-lg rounded-r-none border border-r-0 border-[#dbdfe6] dark:border-gray-600 bg-white dark:bg-gray-800 focus:border-primary focus:ring-0 focus:z-10 h-12 placeholder:text-[#616f89] pl-[15px] pr-2 text-[#111318] dark:text-white text-base font-normal leading-normal"
                    />
                    <div className="text-[#616f89] dark:text-gray-400 flex border border-l-0 border-[#dbdfe6] dark:border-gray-600 bg-white dark:bg-gray-800 items-center justify-center pr-[15px] pl-2 rounded-r-lg cursor-pointer hover:text-primary transition-colors group-focus-within:border-primary group-focus-within:z-10">
                      <span className="material-symbols-outlined" style={{ fontSize: 24 }}>
                        visibility
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions Row */}
                <div className="flex items-center justify-between">
                  <label className="flex gap-x-3 items-center cursor-pointer group">
                    <input
                      id="remember-me"
                      name="remember-me"
                      type="checkbox"
                      className="h-5 w-5 rounded border-[#dbdfe6] dark:border-gray-600 border-2 bg-transparent text-primary focus:ring-0 focus:ring-offset-0 focus:border-primary focus:outline-none transition-all cursor-pointer"
                    />
                    <span className="text-[#111318] dark:text-gray-300 text-sm font-normal leading-normal group-hover:text-primary transition-colors">
                      Keep me logged in
                    </span>
                  </label>
                  <a
                    href="/forgot-password"
                    className="text-sm font-medium text-primary hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
                  >
                    Forgot password?
                  </a>
                </div>

                {/* Submit Button */}
                <div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex w-full cursor-pointer items-center justify-center overflow-hidden rounded-lg h-12 px-5 bg-primary hover:bg-blue-700 text-white text-base font-bold leading-normal tracking-[0.015em] transition-all shadow-md hover:shadow-lg active:scale-[0.98] disabled:opacity-60 disabled:hover:bg-primary"
                  >
                    <span className="truncate">{submitting ? 'Signing in...' : 'Sign In'}</span>
                  </button>
                </div>
              </form>

              <div className="mt-5 rounded-lg border border-[#e5e7eb] bg-[#f8fafc] p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#6b7280]">Demo role accounts</p>
                <div className="mt-2 grid gap-2">
                  {demoAccounts.map((acc) => (
                    <button
                      key={acc.role}
                      type="button"
                      className="flex items-center justify-between rounded-md border bg-white px-3 py-2 text-left text-xs hover:border-primary"
                      onClick={() => {
                        setEmail(acc.email)
                        setPassword(acc.password)
                      }}
                    >
                      <span className="font-semibold text-[#111318]">{acc.role}</span>
                      <span className="text-[#6b7280]">{acc.email}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Footer Info */}
              <div className="mt-8 border-t border-gray-100 dark:border-gray-700 pt-6">
                <div className="flex flex-col items-center justify-center gap-3">
                  <p className="text-sm text-[#616f89]">
                    No account yet? <Link className="text-primary" to="/register">Register</Link>
                  </p>
                  <p className="text-xs text-[#616f89] dark:text-gray-500 text-center">
                    © 2024 University Name. All rights reserved.
                  </p>
                  <div className="flex items-center gap-4">
                    <a
                      href="#"
                      className="text-xs font-medium text-[#616f89] dark:text-gray-500 hover:text-primary transition-colors"
                    >
                      IT Support
                    </a>
                    <span className="h-1 w-1 rounded-full bg-gray-300 dark:bg-gray-600" />
                    <a
                      href="#"
                      className="text-xs font-medium text-[#616f89] dark:text-gray-500 hover:text-primary transition-colors"
                    >
                      Privacy Policy
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
