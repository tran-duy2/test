import { type FormEvent, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import AppShell from '../components/AppShell'
import SubmitIdea from './SubmitIdea'
import AlertModal from '../components/AlertModal'
import { getAuthUser } from '../utils/auth'

type Category = {
  id: string
  name: string
}

type TermsStatus = {
  hasConsented: boolean
  acceptedAt: string | null
  version: string | null
}

type ActiveYear = {
  id: string
  name: string
  startDate?: string | null
  closureDate?: string | null
  finalClosureDate?: string | null
}

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024
const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'image/jpeg',
  'image/png',
])

const SubmitIdeaForm = () => {
  const navigate = useNavigate()
  const currentRole = getAuthUser()?.role
  const isSubmissionBlockedRole =
    currentRole === 'ADMIN' || currentRole === 'QA_MANAGER' || currentRole === 'QA_COORDINATOR'
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [isAnonymous, setIsAnonymous] = useState(false)
  const [files, setFiles] = useState<FileList | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [termsStatus, setTermsStatus] = useState<TermsStatus | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showConsentModal, setShowConsentModal] = useState(false)
  const [activeYear, setActiveYear] = useState<ActiveYear | null>(null)
  const [showDeadlineModal, setShowDeadlineModal] = useState(false)

  useEffect(() => {
    void (async () => {
      setLoading(true)
      setError(null)
      try {
        const [catResp, termsResp, activeYearResp] = await Promise.all([
          api.get<{ data: Category[] }>('/api/taxonomy/categories?limit=100&sort=name'),
          api.get<{ data: TermsStatus }>('/api/terms-consent/status'),
          api.get<{ data: ActiveYear }>('/api/governance/academic-years/active'),
        ])
        setCategories(Array.isArray(catResp?.data) ? catResp.data : [])
        setTermsStatus(termsResp?.data || { hasConsented: false, acceptedAt: null, version: null })
        setActiveYear(activeYearResp?.data ?? null)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load submit form')
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  const submissionClosed = (() => {
    if (!activeYear?.closureDate) return false
    const closure = new Date(activeYear.closureDate)
    if (Number.isNaN(closure.getTime())) return false
    return Date.now() > closure.getTime()
  })()

  const formatDate = (value?: string | null) => {
    if (!value) return '-'
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return '-'
    return date.toLocaleDateString()
  }

  const submitIdea = async () => {
    if (!categoryId) {
      throw new Error('Please select a category.')
    }
    if (files) {
      const invalidTypeFile = Array.from(files).find((file) => !ALLOWED_MIME_TYPES.has(file.type))
      if (invalidTypeFile) {
        throw new Error(`File type not supported: ${invalidTypeFile.name}`)
      }
      const invalidSizeFile = Array.from(files).find((file) => file.size > MAX_FILE_SIZE_BYTES)
      if (invalidSizeFile) {
        throw new Error(`File too large (max 10MB): ${invalidSizeFile.name}`)
      }
    }

    const formData = new FormData()
    formData.append('title', title.trim())
    formData.append('description', description.trim())
    formData.append('categoryId', categoryId)
    formData.append('isAnonymous', String(isAnonymous))
    if (files) {
      Array.from(files).forEach((file) => formData.append('files', file))
    }

    return api.postForm('/api/ideas', formData)
  }

  const handleSubmit = (e?: FormEvent<HTMLFormElement>) => {
    if (e) e.preventDefault()
    if (isSubmissionBlockedRole) {
      setError('Admin, QA Manager, and QA Coordinator are not allowed to submit ideas.')
      return
    }
    if (submissionClosed) {
      setShowDeadlineModal(true)
      return
    }

    if (!termsStatus?.hasConsented) {
      setShowConsentModal(true)
      return
    }

    void (async () => {
      setSubmitting(true)
      setError(null)
      try {
        await submitIdea()
        navigate('/feed')
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Submit failed')
      } finally {
        setSubmitting(false)
      }
    })()
  }

  const handleConsentAgree = () => {
    if (isSubmissionBlockedRole) {
      setError('Admin, QA Manager, and QA Coordinator are not allowed to submit ideas.')
      return
    }
    if (submissionClosed) {
      setShowDeadlineModal(true)
      return
    }
    setShowConsentModal(false)
    setTermsStatus((prev) => prev ? { ...prev, hasConsented: true } : prev)
    
    // Submit immediately after consent is accepted.
    void (async () => {
      setSubmitting(true)
      setError(null)
      try {
        await submitIdea()
        navigate('/feed')
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Submit failed')
      } finally {
        setSubmitting(false)
      }
    })()
  }

  return (
    <AppShell>
      <AlertModal
        isOpen={showDeadlineModal}
        title="Idea submission deadline has passed"
        message="The submit/edit idea window is closed based on the current academic year's Closure Date. Please contact an administrator if you need support."
        onClose={() => setShowDeadlineModal(false)}
      />
      {showConsentModal && (
        <div className="fixed inset-0 z-[100] overflow-y-auto">
          <SubmitIdea 
            onCancel={() => setShowConsentModal(false)}
            onAgree={handleConsentAgree}
          />
        </div>
      )}
      <main className="mx-auto flex max-w-3xl flex-col gap-5 px-3 py-4 md:px-4 md:py-6">
        <header className="flex flex-wrap items-start justify-between gap-2">
          <div>
          <h1 className="text-2xl font-bold leading-snug">Submit a New Idea</h1>
          <p className="mt-1 text-[13px] text-[#6b7280] dark:text-gray-400">
            Share your improvement idea with the University.
          </p>
          </div>
        </header>

        {loading ? <div className="rounded-xl border bg-white dark:border-gray-700 dark:bg-[#111827] px-6 py-5">Loading...</div> : null}
        {error ? <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div> : null}
        {isSubmissionBlockedRole ? (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            The{' '}
            {currentRole === 'QA_MANAGER'
              ? 'QA Manager'
              : currentRole === 'QA_COORDINATOR'
                ? 'QA Coordinator'
                : 'Admin'}{' '}
            account is not allowed to submit ideas.
          </div>
        ) : null}
        {submissionClosed ? (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-700">
            The Closure Date has passed, and idea submission is now closed.
          </div>
        ) : null}

        <section className="rounded-xl border border-[#dbe3ff] bg-[#f5f8ff] px-4 py-3 text-sm text-[#334155]">
          <p className="text-[12px] font-semibold uppercase tracking-wide text-[#64748b]">Current Academic Year</p>
          <p className="mt-1 text-base font-bold text-[#1f2d5a]">{activeYear?.name || 'Not configured'}</p>
          <div className="mt-1 flex flex-wrap items-center gap-3 text-[12px] text-[#475569]">
            <span>Start Date: {formatDate(activeYear?.startDate)}</span>
            <span>Closure Date: {formatDate(activeYear?.closureDate)}</span>
            <span>Final Closure Date: {formatDate(activeYear?.finalClosureDate)}</span>
          </div>
        </section>

        <form className="space-y-5 rounded-xl border border-[#e2e5ef] bg-white dark:border-gray-700 dark:bg-[#111827] px-4 py-4 shadow-sm md:px-6 md:py-5" onSubmit={handleSubmit}>
          <div className="space-y-1">
            <label className="text-[12px] font-semibold uppercase tracking-wide text-[#6b7280]">Idea Title</label>
            <input className="h-10 w-full rounded-lg border border-[#d1d5db] bg-[#f9fafb] dark:border-gray-600 dark:bg-[#0f172a] px-3 text-[13px]" placeholder="e.g. Extend library hours" value={title} onChange={(e) => setTitle(e.target.value)} required disabled={submissionClosed} />
          </div>

          <div className="space-y-1">
            <label className="text-[12px] font-semibold uppercase tracking-wide text-[#6b7280]">Category</label>
            <select
              className="h-10 w-full rounded-lg border border-[#d1d5db] bg-[#f9fafb] dark:border-gray-600 dark:bg-[#0f172a] px-3 py-2 text-[13px]"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
              disabled={submissionClosed}
            >
              <option value="" disabled>
                Select a category
              </option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[12px] font-semibold uppercase tracking-wide text-[#6b7280]">Idea Description</label>
            <textarea rows={5} className="w-full rounded-lg border border-[#d1d5db] bg-[#f9fafb] dark:border-gray-600 dark:bg-[#0f172a] px-3 py-2 text-[13px]" placeholder="Describe your idea..." value={description} onChange={(e) => setDescription(e.target.value)} required disabled={submissionClosed} />
          </div>

          <div className="space-y-2">
            <label className="flex items-start gap-2 text-[12px]">
              <input type="checkbox" className="mt-0.5 h-4 w-4 rounded border-[#d1d5db] text-primary" checked={isAnonymous} onChange={(e) => setIsAnonymous(e.target.checked)} disabled={submissionClosed} />
              <span>
                <span className="font-semibold">Post anonymously</span>
              </span>
            </label>
            <div className="space-y-1">
              <label className="text-[12px] font-semibold uppercase tracking-wide text-[#6b7280]">Supporting Documents (optional)</label>
              <input type="file" multiple className="w-full rounded-lg border border-dashed border-[#cbd5e1] bg-[#f9fafb] dark:border-gray-600 dark:bg-[#0f172a] px-3 py-2 text-[12px]" onChange={(e) => setFiles(e.target.files)} disabled={submissionClosed} />
              <p className="text-[11px] text-[#6b7280]">Allowed: PDF, DOC, DOCX, XLS, XLSX, JPG, PNG. Max 10MB each file.</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#e5e7eb] dark:border-gray-700 pt-3">
            <button type="button" className="rounded-full border border-[#d1d5db] bg-white px-4 py-2 text-[13px]" onClick={() => navigate(-1)}>
              Cancel
            </button>
            <button type="submit" disabled={submitting || loading || submissionClosed || isSubmissionBlockedRole} className="rounded-full bg-primary px-5 py-2 text-[13px] font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60">
              {submitting ? 'Submitting...' : 'Submit Idea'}
            </button>
          </div>
        </form>
      </main>
    </AppShell>
  )
}

export default SubmitIdeaForm
