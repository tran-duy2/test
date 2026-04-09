import { useEffect, useState } from 'react'
import { api } from '../services/api'

interface SubmitIdeaProps {
  onCancel?: () => void
  onAgree?: () => void
}

type TermsStatus = {
  hasConsented: boolean
  acceptedAt: string | null
  version: string | null
}

const SubmitIdea = ({ onCancel, onAgree }: SubmitIdeaProps) => {
  const [termsStatus, setTermsStatus] = useState<TermsStatus | null>(null)
  const [agree, setAgree] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    void (async () => {
      setLoading(true)
      setError(null)
      try {
        const res = await api.get<{ data: TermsStatus }>('/api/terms-consent/status')
        setTermsStatus(res?.data || { hasConsented: false, acceptedAt: null, version: null })
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load terms status')
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  const handleAgree = () => {
    void (async () => {
      setError(null)
      try {
        if (!termsStatus?.hasConsented) {
          if (!agree) {
            setError('You must check "I agree" to continue.')
            return
          }
          await api.post('/api/terms-consent/accept', { version: 'v1' })
        }
        if (onAgree) onAgree()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Cannot continue')
      }
    })()
  }

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center bg-background-light/60 px-4 py-8 text-[#111318]">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top,_rgba(15,23,42,0.4),_transparent_55%),radial-gradient(circle_at_bottom,_rgba(37,99,235,0.35),_transparent_55%)] blur-sm" />
      <div className="relative z-10 w-full max-w-3xl rounded-2xl bg-white shadow-2xl ring-1 ring-black/5">
        <div className="flex items-start gap-3 border-b border-[#e5e7eb] px-8 py-5">
          <div className="mt-1 flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
            <span className="material-symbols-outlined text-[20px]">policy</span>
          </div>
          <div>
            <h2 className="text-[18px] font-bold leading-tight">Terms of Service &amp; Privacy Policy</h2>
            <p className="mt-0.5 text-[12px] text-[#6b7280]">You must agree before submitting an idea.</p>
          </div>
        </div>

        <div className="max-h-[420px] space-y-4 overflow-y-auto px-8 py-6 text-[13px] leading-relaxed text-[#374151]">
          <p>
            By submitting an idea, you agree to University moderation policies and acknowledge that anonymous posts still
            keep your identity in secure records for investigation if required.
          </p>
          <p>
            Inappropriate, offensive, or irrelevant content may be removed. Submission does not guarantee implementation.
          </p>

          {loading ? <p className="text-[#6b7280]">Checking your consent status...</p> : null}
          {error ? <p className="text-red-600">{error}</p> : null}

          {termsStatus?.hasConsented ? (
            <p className="text-green-700">
              You already accepted Terms (version {termsStatus.version || 'v1'}).
            </p>
          ) : (
            <label className="flex items-start gap-2 rounded border bg-[#f8fafc] px-3 py-2">
              <input type="checkbox" className="mt-0.5 h-4 w-4" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
              <span>I agree to the Terms &amp; Conditions.</span>
            </label>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[#e5e7eb] bg-[#f9fafb] px-8 py-4">
          <button className="rounded-full border border-[#d1d5db] bg-white px-5 py-2 text-[13px] font-medium text-[#374151] hover:bg-gray-50" type="button" onClick={onCancel}>
            Cancel
          </button>
          <button className="rounded-full bg-primary px-5 py-2 text-[13px] font-semibold text-white shadow-sm hover:bg-blue-700" type="button" onClick={handleAgree} disabled={loading}>
            Agree and Continue
          </button>
        </div>
      </div>
    </div>
  )
}

export default SubmitIdea
