const DataExport = () => {
  return (
    <div className="min-h-screen bg-[#f3f4fb] text-[#111318] font-display">
      {/* Top bar */}
      <header className="flex items-center justify-between border-b border-[#e2e5ef] bg-white px-10 py-3">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white">
              <span className="material-symbols-outlined text-[20px]">cloud_download</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[14px] font-bold">UniIdeas QA Portal</span>
            </div>
          </div>
        </div>
        <nav className="flex items-center gap-6 text-[13px] font-medium text-[#6b7280]">
          <button className="hover:text-primary">Dashboard</button>
          <button className="hover:text-primary">Ideas</button>
          <button className="relative text-primary">
            Reports
            <span className="absolute -bottom-1 left-0 h-[3px] w-full rounded-full bg-primary" />
          </button>
          <button className="hover:text-primary">Settings</button>
          <div
            className="h-8 w-8 rounded-full bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage:
                'url("https://images.pexels.com/photos/1181519/pexels-photo-1181519.jpeg?auto=compress&cs=tinysrgb&w=200")',
            }}
          />
        </nav>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col gap-6 px-6 py-6">
        {/* Breadcrumb */}
        <nav className="text-[11px] font-medium text-[#9ca3af]">
          <ol className="flex items-center gap-1">
            <li className="text-[#6b7280]">Home</li>
            <li>›</li>
            <li className="text-[#6b7280]">QA Portal</li>
            <li>›</li>
            <li className="text-primary">Data Export</li>
          </ol>
        </nav>

        {/* Title */}
        <header>
          <h1 className="text-2xl font-bold leading-snug">Data Export &amp; Reporting</h1>
          <p className="mt-1 text-[13px] text-[#6b7280]">
            Manage data extraction and review system closure status.
          </p>
        </header>

        {/* Status banner */}
        <section className="flex flex-col gap-4 rounded-xl border border-[#d1fae5] bg-[#ecfdf3] px-6 py-4 shadow-sm md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-[12px] font-semibold text-[#15803d]">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#bbf7d0] text-[#16a34a]">
                <span className="material-symbols-outlined text-[16px]">check</span>
              </span>
              <span>STATUS: EXPORT ENABLED</span>
            </div>
            <p className="text-[13px]">
              The Final Closure Date for this academic year is set for{' '}
              <span className="font-semibold">June 30th</span>.
            </p>
            <p className="mt-1 text-[12px] text-[#4b5563]">
              Data export features are currently enabled. All exports will be logged for security auditing
              purposes.
            </p>
          </div>
          <div className="h-20 w-40 rounded-lg bg-gradient-to-br from-[#0ea5e9] via-[#4f46e5] to-[#22c55e]" />
        </section>

        {/* Available Exports */}
        <section className="space-y-4">
          <h2 className="text-[14px] font-semibold uppercase tracking-wide text-[#6b7280]">
            Available Exports
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {/* Idea Database card */}
            <div className="flex flex-col justify-between rounded-xl border border-[#e2e5ef] bg-white px-6 py-5 shadow-sm">
              <div className="space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eef2ff] text-[#4f46e5]">
                  <span className="material-symbols-outlined text-[22px]">table</span>
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold">Idea Database</h3>
                  <p className="mt-1 text-[13px] text-[#4b5563]">
                    Generate a detailed report of <span className="font-semibold">1,240 ideas</span> and{' '}
                    <span className="font-semibold">450 comments</span>. Includes submission dates, author
                    details, and current approval status.
                  </p>
                </div>
              </div>
              <div className="mt-4 space-y-1">
                <button className="flex h-10 w-full items-center justify-center rounded-lg bg-primary text-[13px] font-semibold text-white shadow-sm hover:bg-blue-700">
                  <span className="material-symbols-outlined mr-1 text-[18px]">download</span>
                  Export as CSV
                </button>
                <p className="text-center text-[11px] text-[#9ca3af]">Estimated time: ~15 seconds</p>
              </div>
            </div>

            {/* Document Archive card */}
            <div className="flex flex-col justify-between rounded-xl border border-[#e2e5ef] bg-white px-6 py-5 shadow-sm">
              <div className="space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e0f2fe] text-[#0284c7]">
                  <span className="material-symbols-outlined text-[22px]">folder_zip</span>
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold">Document Archive</h3>
                  <p className="mt-1 text-[13px] text-[#4b5563]">
                    Retrieve all uploaded PDFs, images, and supplementary files attached to ideas. Files are
                    organized by Idea ID.
                  </p>
                </div>
              </div>
              <div className="mt-4 space-y-1">
                <button className="flex h-10 w-full items-center justify-center rounded-lg border border-[#2563eb] bg-[#eef2ff] text-[13px] font-semibold text-[#2563eb] hover:bg-[#dbeafe]">
                  <span className="material-symbols-outlined mr-1 text-[18px]">archive</span>
                  Download ZIP Archive
                </button>
                <p className="text-center text-[11px] text-[#9ca3af]">Size: approx. 450 MB</p>
              </div>
            </div>
          </div>
        </section>

        {/* Help text */}
        <footer className="mt-4 flex items-center justify-center gap-2 text-[11px] text-[#9ca3af]">
          <span className="material-symbols-outlined text-[16px]">help</span>
          <span>Need help with exports or encountering errors? Contact IT Support.</span>
        </footer>
      </main>
    </div>
  )
}

export default DataExport

