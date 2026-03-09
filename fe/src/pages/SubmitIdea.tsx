interface SubmitIdeaProps {
  onCancel?: () => void
  onAgree?: () => void
}

const SubmitIdea = ({ onCancel, onAgree }: SubmitIdeaProps) => {
  return (
    <div className="relative flex min-h-screen w-full items-center justify-center bg-background-light/60 px-4 py-8 text-[#111318]">
      {/* Blurred background overlay to mimic underlying page */}
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top,_rgba(15,23,42,0.4),_transparent_55%),radial-gradient(circle_at_bottom,_rgba(37,99,235,0.35),_transparent_55%)] blur-sm" />

      {/* Modal container */}
      <div className="relative z-10 w-full max-w-3xl rounded-2xl bg-white shadow-2xl ring-1 ring-black/5">
        {/* Header */}
        <div className="flex items-start gap-3 border-b border-[#e5e7eb] px-8 py-5">
          <div className="mt-1 flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
            <span className="material-symbols-outlined text-[20px]">policy</span>
          </div>
          <div>
            <h2 className="text-[18px] font-bold leading-tight">Terms of Service &amp; Privacy Policy</h2>
            <p className="mt-0.5 text-[12px] text-[#6b7280]">
              Please review the agreement below before submitting your idea.
            </p>
          </div>
        </div>

        {/* Body */}
        <div className="max-h-[420px] space-y-4 overflow-y-auto px-8 py-6 text-[13px] leading-relaxed text-[#374151]">
          <section>
            <h3 className="mb-1 font-semibold">1. Intellectual Property Rights</h3>
            <p>
              By submitting an idea to UniIdeas, you acknowledge and agree that any contribution, suggestion, or idea
              submitted becomes the sole property of the University immediately upon submission. You hereby assign all
              rights, title, and interest in and to the submission to the University.
            </p>
          </section>

          <section>
            <h3 className="mb-1 font-semibold">2. Public Visibility &amp; Anonymity</h3>
            <p>
              Unless the &quot;Post Anonymously&quot; option is selected, your name and department affiliation will be visible
              to all logged-in staff and students. If you choose to post anonymously, your identity will be hidden from
              the public interface but remains accessible to system administrators and the Idea Review Committee for
              verification purposes.
            </p>
          </section>

          <section>
            <h3 className="mb-1 font-semibold">3. Appropriate Content</h3>
            <p>
              All submissions must adhere to the University Code of Conduct. Content that is discriminatory, offensive,
              defamatory, or irrelevant to university operations will be removed without notice, and disciplinary action
              may be taken.
            </p>
          </section>

          <section>
            <h3 className="mb-1 font-semibold">4. Review Process</h3>
            <p>
              Submission of an idea does not guarantee implementation. The University reserves the right to accept,
              reject, or modify any idea based on feasibility, budget, and strategic alignment. You will be notified via
              email regarding the status of your submission.
            </p>
          </section>

          <section>
            <h3 className="mb-1 font-semibold">5. Data Privacy</h3>
            <p>
              We collect personal data (name, email, department) to facilitate the management of the idea lifecycle.
              This data is processed in accordance with the University&apos;s General Privacy Policy.
            </p>
          </section>
        </div>

        {/* Footer buttons */}
        <div className="flex items-center justify-end gap-3 border-t border-[#e5e7eb] bg-[#f9fafb] px-8 py-4">
          <button
            className="rounded-full border border-[#d1d5db] bg-white px-5 py-2 text-[13px] font-medium text-[#374151] hover:bg-gray-50"
            type="button"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            className="rounded-full bg-primary px-5 py-2 text-[13px] font-semibold text-white shadow-sm hover:bg-blue-700"
            type="button"
            onClick={onAgree ?? onCancel}
          >
            Agree and Continue
          </button>
        </div>
      </div>
    </div>
  )
}

export default SubmitIdea

