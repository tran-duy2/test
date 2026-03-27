import { type FormEvent, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import ThemeToggle from '../components/ThemeToggle'

type Category = {
  id: string
  name: string
}

type TermsStatus = {
  hasConsented: boolean
  acceptedAt: string | null
  version: string | null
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
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [categoryIds, setCategoryIds] = useState<string[]>([])
  const [isAnonymous, setIsAnonymous] = useState(false)
  const [agree, setAgree] = useState(false)
  const [files, setFiles] = useState<FileList | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [termsStatus, setTermsStatus] = useState<TermsStatus | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    void (async () => {
      setLoading(true)
      setError(null)
      try {
        const [catResp, termsResp] = await Promise.all([
          api.get<{ data: Category[] }>('/api/taxonomy/categories?limit=100&sort=name'),
          api.get<{ data: TermsStatus }>('/api/terms-consent/status'),
        ])
        setCategories(Array.isArray(catResp?.data) ? catResp.data : [])
        setTermsStatus(termsResp?.data || { hasConsented: false, acceptedAt: null, version: null })
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load submit form')
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  const ensureTermsAccepted = async () => {
    if (termsStatus?.hasConsented) return
    if (!agree) {
      throw new Error('Bạn phải tick "I agree" trước khi submit idea.')
    }

    await api.post('/api/terms-consent/accept', { version: 'v1' })
    setTermsStatus({ hasConsented: true, acceptedAt: new Date().toISOString(), version: 'v1' })
  }

  const submitIdea = async () => {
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
    categoryIds.forEach((categoryId) => formData.append('categoryIds', categoryId))
    formData.append('isAnonymous', String(isAnonymous))
    if (files) {
      Array.from(files).forEach((file) => formData.append('files', file))
    }

    return api.postForm('/api/ideas', formData)
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    void (async () => {
      setSubmitting(true)
      setError(null)
      try {
        await ensureTermsAccepted()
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
    <div className="min-h-screen bg-background-light px-3 py-5 text-[#111318] font-display dark:bg-[#0b1220] dark:text-gray-100 md:px-4 md:py-8">
      <main className="mx-auto flex max-w-3xl flex-col gap-5">
        <header className="flex flex-wrap items-start justify-between gap-2">
          <div>
          <h1 className="text-2xl font-bold leading-snug">Submit a New Idea</h1>
          <p className="mt-1 text-[13px] text-[#6b7280] dark:text-gray-400">
            Share your improvement idea with the University.
          </p>
          </div>
          <ThemeToggle />
        </header>

        {loading ? <div className="rounded-xl border bg-white dark:border-gray-700 dark:bg-[#111827] px-6 py-5">Loading...</div> : null}
        {error ? <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div> : null}

        <form className="space-y-5 rounded-xl border border-[#e2e5ef] bg-white dark:border-gray-700 dark:bg-[#111827] px-4 py-4 shadow-sm md:px-6 md:py-5" onSubmit={handleSubmit}>
          <div className="space-y-1">
            <label className="text-[12px] font-semibold uppercase tracking-wide text-[#6b7280]">Idea Title</label>
            <input className="h-10 w-full rounded-lg border border-[#d1d5db] bg-[#f9fafb] dark:border-gray-600 dark:bg-[#0f172a] px-3 text-[13px]" placeholder="e.g. Extend library hours" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>

          <div className="space-y-1">
            <label className="text-[12px] font-semibold uppercase tracking-wide text-[#6b7280]">Categories (multi-select)</label>
            <select
              multiple
              className="min-h-28 w-full rounded-lg border border-[#d1d5db] bg-[#f9fafb] dark:border-gray-600 dark:bg-[#0f172a] px-3 py-2 text-[13px]"
              value={categoryIds}
              onChange={(e) => {
                const values = Array.from(e.target.selectedOptions).map((opt) => opt.value)
                setCategoryIds(values)
              }}
              required
            >
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-[#6b7280]">Giữ Ctrl/Cmd để chọn nhiều category.</p>
          </div>

          <div className="space-y-1">
            <label className="text-[12px] font-semibold uppercase tracking-wide text-[#6b7280]">Idea Description</label>
            <textarea rows={5} className="w-full rounded-lg border border-[#d1d5db] bg-[#f9fafb] dark:border-gray-600 dark:bg-[#0f172a] px-3 py-2 text-[13px]" placeholder="Describe your idea..." value={description} onChange={(e) => setDescription(e.target.value)} required />
          </div>

          <div className="space-y-2">
            <label className="flex items-start gap-2 text-[12px]">
              <input type="checkbox" className="mt-0.5 h-4 w-4 rounded border-[#d1d5db] text-primary" checked={isAnonymous} onChange={(e) => setIsAnonymous(e.target.checked)} />
              <span>
                <span className="font-semibold">Post anonymously</span>
              </span>
            </label>
            <div className="space-y-1">
              <label className="text-[12px] font-semibold uppercase tracking-wide text-[#6b7280]">Supporting Documents (optional)</label>
              <input type="file" multiple className="w-full rounded-lg border border-dashed border-[#cbd5e1] bg-[#f9fafb] dark:border-gray-600 dark:bg-[#0f172a] px-3 py-2 text-[12px]" onChange={(e) => setFiles(e.target.files)} />
              <p className="text-[11px] text-[#6b7280]">Allowed: PDF, DOC, DOCX, XLS, XLSX, JPG, PNG. Max 10MB each file.</p>
            </div>
          </div>

          <div className="rounded-lg bg-[#f8fafc] px-3 py-3 text-[12px] text-[#374151]">
            <p className="font-semibold">Terms & Conditions</p>
            <p className="mt-1">
              By submitting, you agree that your idea may be reviewed and moderated by the University according to policy.
            </p>
            {termsStatus?.hasConsented ? (
              <p className="mt-2 text-[#16a34a]">You already agreed to Terms (version {termsStatus.version || 'v1'}).</p>
            ) : (
              <label className="mt-2 flex items-start gap-2">
                <input type="checkbox" className="mt-0.5 h-4 w-4" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
                <span>I agree to the Terms & Conditions.</span>
              </label>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#e5e7eb] dark:border-gray-700 pt-3">
            <button type="button" className="rounded-full border border-[#d1d5db] bg-white px-4 py-2 text-[13px]" onClick={() => navigate(-1)}>
              Cancel
            </button>
            <button type="submit" disabled={submitting || loading} className="rounded-full bg-primary px-5 py-2 text-[13px] font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60">
              {submitting ? 'Submitting...' : 'Submit Idea'}
            </button>
          </div>
        </form>
      </main>
    </div>
  )
}

export default SubmitIdeaForm

