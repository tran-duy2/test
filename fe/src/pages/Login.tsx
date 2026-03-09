import { useId, useState } from 'react'
import '../styles/auth.css'

function CapIcon() {
  return (
    <div className="auth__cap" aria-hidden="true">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path
          d="M12 3L1.5 8.5L12 14l10.5-5.5L12 3Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M5 11v5c0 1.2 3.1 3 7 3s7-1.8 7-3v-5"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  )
}

function MailIcon() {
  return (
    <svg className="auth__inputIcon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4.5 7.5h15v9h-15v-9Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M5.2 8.1 12 12.9l6.8-4.8"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function EyeIcon({ open }: { open: boolean }) {
  return (
    <svg className="auth__eyeIcon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      {!open && (
        <path
          d="M4 20 20 4"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      )}
    </svg>
  )
}

export default function Login() {
  const emailId = useId()
  const passwordId = useId()
  const keepId = useId()

  const [showPassword, setShowPassword] = useState(false)

  return (
    <div className="auth">
      <div className="auth__bg" aria-hidden="true" />
      <div className="auth__card" role="main" aria-label="Sign in">
        <CapIcon />

        <h1 className="auth__title">Sign in to UniIdeas</h1>
        <p className="auth__subtitle">Manage and submit your improvement ideas.</p>

        <form className="auth__form" onSubmit={(e) => e.preventDefault()}>
          <label className="auth__label" htmlFor={emailId}>
            Institutional Email
          </label>
          <div className="auth__inputWrap">
            <MailIcon />
            <input
              id={emailId}
              name="email"
              type="email"
              className="auth__input"
              placeholder="user@university.edu"
              autoComplete="email"
            />
          </div>

          <label className="auth__label" htmlFor={passwordId}>
            Password
          </label>
          <div className="auth__inputWrap">
            <input
              id={passwordId}
              name="password"
              type={showPassword ? 'text' : 'password'}
              className="auth__input auth__input--noLeftIcon"
              placeholder="••••••••"
              autoComplete="current-password"
            />
            <button
              type="button"
              className="auth__eyeBtn"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              <EyeIcon open={showPassword} />
            </button>
          </div>

          <div className="auth__row">
            <label className="auth__checkbox">
              <input id={keepId} type="checkbox" />
              <span>Keep me logged in</span>
            </label>
            <a className="auth__link" href="#">
              Forgot password?
            </a>
          </div>

          <button className="auth__submit" type="submit">
            Sign In
          </button>
        </form>

        <div className="auth__divider" />

        <footer className="auth__footer">
          <div className="auth__copyright">© 2024 University Name. All rights reserved.</div>
          <div className="auth__footerLinks">
            <a className="auth__link" href="#">
              IT Support
            </a>
            <span className="auth__dot">•</span>
            <a className="auth__link" href="#">
              Privacy Policy
            </a>
          </div>
        </footer>
      </div>
    </div>
  )
}

