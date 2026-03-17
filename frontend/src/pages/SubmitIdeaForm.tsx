import { useNavigate } from 'react-router-dom'

const SubmitIdeaForm = () => {
  const navigate = useNavigate()

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    // Sau này sẽ gọi API; hiện tạm điều hướng về trang feed
    navigate('/feed')
  }

  return (
    <div className="min-h-screen bg-background-light px-4 py-8 text-[#111318] font-display">
      <main className="mx-auto flex max-w-3xl flex-col gap-5">
        {/* Title + helper text */}
        <header>
          <h1 className="text-2xl font-bold leading-snug">Submit a New Idea</h1>
          <p className="mt-1 text-[13px] text-[#6b7280]">
            Share your improvement idea with the University. Please review the required fields and
            upload any supporting documents.
          </p>
          <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#eef2ff] px-3 py-1 text-[11px] text-[#4f46e5]">
            <span className="material-symbols-outlined text-[16px]">policy</span>
            <span>By submitting, you agree to the UniIdeas Terms of Service &amp; Privacy Policy.</span>
          </div>
        </header>

        <form
          className="space-y-5 rounded-xl border border-[#e2e5ef] bg-white px-6 py-5 shadow-sm"
          onSubmit={handleSubmit}
        >
          {/* Title */}
          <div className="space-y-1">
            <label className="text-[12px] font-semibold uppercase tracking-wide text-[#6b7280]">
              Idea Title
            </label>
            <input
              className="h-10 w-full rounded-lg border border-[#d1d5db] bg-[#f9fafb] px-3 text-[13px] text-[#111318] placeholder:text-[#9ca3af] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              placeholder="e.g. Extend library hours during exam periods"
            />
          </div>

          {/* Department & Category */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1">
              <label className="text-[12px] font-semibold uppercase tracking-wide text-[#6b7280]">
                Department
              </label>
              <select className="h-10 w-full rounded-lg border border-[#d1d5db] bg-[#f9fafb] px-3 text-[13px] text-[#111318] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary">
                <option value="">Select department…</option>
                <option>Engineering</option>
                <option>IT Services</option>
                <option>Facilities</option>
                <option>Arts &amp; Humanities</option>
                <option>Business</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[12px] font-semibold uppercase tracking-wide text-[#6b7280]">
                Category
              </label>
              <select className="h-10 w-full rounded-lg border border-[#d1d5db] bg-[#f9fafb] px-3 text-[13px] text-[#111318] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary">
                <option value="">Choose category…</option>
                <option>Campus Facilities</option>
                <option>IT Support</option>
                <option>Curriculum Dev</option>
                <option>Student Events</option>
                <option>Library Services</option>
              </select>
              <p className="text-[11px] text-[#9ca3af]">
                Categories are managed by the QA Manager and help group similar ideas.
              </p>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label className="text-[12px] font-semibold uppercase tracking-wide text-[#6b7280]">
              Idea Description
            </label>
            <textarea
              rows={5}
              className="w-full rounded-lg border border-[#d1d5db] bg-[#f9fafb] px-3 py-2 text-[13px] text-[#111318] placeholder:text-[#9ca3af] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              placeholder="Describe the current problem, your proposed improvement, and any expected benefits."
            />
            <p className="text-[11px] text-[#9ca3af]">
              Avoid including sensitive personal data. Submissions should follow the University Code
              of Conduct.
            </p>
          </div>

          {/* Anonymous & file upload */}
          <div className="grid gap-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1.7fr)]">
            <div className="space-y-2 rounded-lg bg-[#f9fafb] px-3 py-3">
              <label className="flex items-start gap-2 text-[12px]">
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 rounded border-[#d1d5db] text-primary focus:ring-primary"
                />
                <span>
                  <span className="font-semibold">Post anonymously</span>
                  <br />
                  <span className="text-[#6b7280]">
                    Your name will be hidden from other users, but stored securely so inappropriate
                    ideas can be investigated if required.
                  </span>
                </span>
              </label>
            </div>

            <div className="space-y-1">
              <label className="text-[12px] font-semibold uppercase tracking-wide text-[#6b7280]">
                Supporting Documents (optional)
              </label>
              <div className="flex items-center justify-between rounded-lg border border-dashed border-[#cbd5e1] bg-[#f9fafb] px-3 py-3">
                <div className="flex flex-col text-[12px]">
                  <span className="font-medium text-[#111318]">Upload files</span>
                  <span className="text-[#9ca3af]">
                    PDF, DOCX, or image files. Max 10 MB per file.
                  </span>
                </div>
                <button
                  type="button"
                  className="rounded-lg border border-[#d1d5db] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#374151] hover:bg-gray-50"
                >
                  Choose File
                </button>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse items-stretch justify-between gap-3 pt-3 border-t border-[#e5e7eb] md:flex-row md:items-center">
            <p className="text-[11px] text-[#9ca3af]">
              By submitting, you confirm that this idea complies with University policies and does
              not contain confidential or offensive content.
            </p>
            <div className="flex items-center gap-2 self-end">
              <button
                type="button"
                className="rounded-full border border-[#d1d5db] bg-white px-4 py-2 text-[13px] font-medium text-[#374151] hover:bg-gray-50"
                onClick={() => navigate(-1)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-primary px-5 py-2 text-[13px] font-semibold text-white shadow-sm hover:bg-blue-700"
              >
                Submit Idea
              </button>
            </div>
          </div>
        </form>
      </main>
    </div>
  )
}

export default SubmitIdeaForm

