const AnalyticsDashboard = () => {
  return (
    <div className="flex min-h-screen bg-[#f3f4fb] text-[#111318] font-display">
      {/* Sidebar */}
      <aside className="flex w-64 flex-col justify-between border-r border-[#e2e5ef] bg-white px-4 py-5">
        <div className="space-y-6">
          {/* Brand */}
          <div className="flex items-center gap-3 px-1">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-white">
              <span className="material-symbols-outlined text-[22px]">insights</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[15px] font-bold leading-tight">UniIdeas</span>
              <span className="text-[11px] text-[#6b7280]">QA Manager Portal</span>
            </div>
          </div>

          {/* Nav */}
          <nav className="space-y-1 text-[13px]">
            <button className="flex w-full items-center gap-3 rounded-lg bg-primary/10 px-3 py-2 text-primary">
              <span className="material-symbols-outlined text-[18px]">dashboard</span>
              <span>Dashboard</span>
            </button>
            <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[#6b7280] hover:bg-[#f3f4f6]">
              <span className="material-symbols-outlined text-[18px]">lightbulb</span>
              <span>Manage Ideas</span>
            </button>
            <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[#6b7280] hover:bg-[#f3f4f6]">
              <span className="material-symbols-outlined text-[18px]">apartment</span>
              <span>Departments</span>
            </button>
            <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[#6b7280] hover:bg-[#f3f4f6]">
              <span className="material-symbols-outlined text-[18px]">bar_chart</span>
              <span>Reports</span>
            </button>
          </nav>

          <div className="pt-3 text-[11px] font-semibold uppercase tracking-wide text-[#9ca3af]">
            System
          </div>
          <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[13px] text-[#6b7280] hover:bg-[#f3f4f6]">
            <span className="material-symbols-outlined text-[18px]">settings</span>
            <span>Settings</span>
          </button>
        </div>

        {/* Footer user */}
        <div className="mt-4 rounded-xl bg-[#f9fafb] px-3 py-3 text-[12px]">
          <p className="text-[11px] font-semibold text-[#6b7280]">Dr. A. Smith</p>
          <p className="text-[11px] text-[#9ca3af]">QA Lead</p>
        </div>
      </aside>

      {/* Main area */}
      <main className="flex flex-1 flex-col px-8 py-6">
        {/* Header row */}
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold leading-snug">Analytics Dashboard</h1>
            <p className="mt-1 text-[13px] text-[#6b7280]">
              Welcome back, get insights on university improvements.
            </p>
          </div>
          <div className="flex items-center gap-3 text-[12px]">
            <button className="flex items-center gap-2 rounded-lg border border-[#e2e5ef] bg-white px-3 py-2 text-[#374151] hover:bg-gray-50">
              <span className="material-symbols-outlined text-[18px] text-[#9ca3af]">calendar_today</span>
              <span>This Semester</span>
              <span className="material-symbols-outlined text-[16px] text-[#9ca3af]">expand_more</span>
            </button>
            <button className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-[12px] font-semibold text-white shadow-sm hover:bg-blue-700">
              <span className="material-symbols-outlined text-[18px]">file_download</span>
              <span>Export Report</span>
            </button>
          </div>
        </div>

        <div className="grid flex-1 grid-cols-1 gap-5 lg:grid-cols-[2.1fr,1.2fr]">
          {/* Left column main content */}
          <div className="space-y-5">
            {/* KPI cards */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {/* Total Ideas Submitted */}
              <div className="rounded-xl border border-[#e2e5ef] bg-white px-4 py-4 shadow-sm">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-[#9ca3af]">
                      Total Ideas Submitted
                    </p>
                  </div>
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#eff6ff] text-[#1d4ed8]">
                    <span className="material-symbols-outlined text-[18px]">lightbulb</span>
                  </div>
                </div>
                <div className="flex items-end gap-3">
                  <p className="text-2xl font-bold">1,240</p>
                  <span className="rounded-full bg-[#dcfce7] px-2 py-0.5 text-[10px] font-semibold text-[#16a34a]">
                    ▲ 12%
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#9ca3af]">vs. last month</p>
              </div>

              {/* Active Contributors */}
              <div className="rounded-xl border border-[#e2e5ef] bg-white px-4 py-4 shadow-sm">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#9ca3af]">
                    Active Contributors
                  </p>
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#fef3c7] text-[#b45309]">
                    <span className="material-symbols-outlined text-[18px]">group</span>
                  </div>
                </div>
                <div className="flex items-end gap-3">
                  <p className="text-2xl font-bold">350</p>
                  <span className="rounded-full bg-[#dcfce7] px-2 py-0.5 text-[10px] font-semibold text-[#16a34a]">
                    ▲ 5%
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#9ca3af]">Staff &amp; Faculty members</p>
              </div>

              {/* Top Category */}
              <div className="rounded-xl border border-[#e2e5ef] bg-white px-4 py-4 shadow-sm">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-[#9ca3af]">
                  Top Category
                </p>
                <p className="text-[13px] font-semibold text-[#6b7280]">Campus Facilities</p>
                <p className="mt-4 text-[11px] text-[#9ca3af]">32% of total submissions</p>
              </div>
            </div>

            {/* Ideas Submission by Department (bar chart) */}
            <section className="rounded-xl border border-[#e2e5ef] bg-white px-5 py-4 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h2 className="text-[13px] font-semibold">Ideas Submission by Department</h2>
                  <p className="text-[11px] text-[#6b7280]">
                    Comparing submission volume across faculties.
                  </p>
                </div>
                <button className="flex h-7 w-7 items-center justify-center rounded-full text-[#9ca3af] hover:bg-[#f3f4f6]">
                  <span className="material-symbols-outlined text-[18px]">more_horiz</span>
                </button>
              </div>

              <div className="mt-4 grid grid-cols-6 gap-2 pb-2 pt-4 text-center text-[11px] text-[#6b7280]">
                {[
                  { label: 'Eng', value: 60 },
                  { label: 'Arts', value: 25 },
                  { label: 'Admin', value: 20 },
                  { label: 'Science', value: 85 },
                  { label: 'Law', value: 35 },
                  { label: 'Med', value: 55 },
                ].map((item, idx) => (
                  <div key={item.label} className="flex flex-col items-center gap-2">
                    <div className="flex h-40 w-8 items-end rounded-full bg-[#e5e7eb]">
                      <div
                        className={`mx-auto w-8 rounded-full bg-primary`}
                        style={{ height: `${item.value}%` }}
                      />
                    </div>
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right column */}
          <aside className="space-y-4">
            {/* Recent Ideas */}
            <section className="rounded-xl border border-[#e2e5ef] bg-white px-5 py-4 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-[13px] font-semibold">Recent Ideas</h2>
                <span className="text-[11px] text-[#9ca3af]">
                  Latest submissions awaiting review.
                </span>
              </div>

              <div className="space-y-3 text-[12px]">
                {[
                  {
                    initials: 'JD',
                    color: 'bg-[#e0f2fe] text-[#0369a1]',
                    title: 'Extend Library Hours',
                    dept: 'John Doe · Engineering',
                    time: '2h ago',
                  },
                  {
                    initials: 'SM',
                    color: 'bg-[#dcfce7] text-[#15803d]',
                    title: 'Recycling Bins in Cafeteria',
                    dept: 'Sarah Miller · Science',
                    time: '5h ago',
                  },
                  {
                    initials: 'AK',
                    color: 'bg-[#fef3c7] text-[#b45309]',
                    title: 'New Parking System',
                    dept: 'Alex King · Admin',
                    time: '1d ago',
                  },
                  {
                    initials: 'EL',
                    color: 'bg-[#fce7f3] text-[#be185d]',
                    title: 'Student Lounge Upgrade',
                    dept: 'Emma Lee · Arts',
                    time: '1d ago',
                  },
                ].map((idea) => (
                  <div
                    key={idea.title}
                    className="flex items-start justify-between gap-2 rounded-lg px-1 py-1.5 hover:bg-[#f9fafb]"
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-semibold ${idea.color}`}
                      >
                        {idea.initials}
                      </div>
                      <div>
                        <p className="text-[13px] font-semibold">{idea.title}</p>
                        <p className="text-[11px] text-[#6b7280]">{idea.dept}</p>
                      </div>
                    </div>
                    <span className="text-[11px] text-[#9ca3af]">{idea.time}</span>
                  </div>
                ))}
              </div>

              <button className="mt-3 w-full rounded-lg bg-[#f3f4f6] py-2 text-center text-[12px] font-semibold text-primary hover:bg-[#e5e7eb]">
                View all submissions &rarr;
              </button>
            </section>
          </aside>
        </div>
      </main>
    </div>
  )
}

export default AnalyticsDashboard

