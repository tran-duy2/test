const AdminConfig = () => {
  return (
    <div className="flex min-h-screen bg-background-light text-[#111318] font-display">
      {/* Sidebar */}
      <aside className="flex w-64 flex-col justify-between border-r border-[#e2e5ef] bg-white px-4 py-5">
        <div className="space-y-6">
          {/* Brand */}
          <div className="flex items-center gap-3 px-1">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-white">
              <span className="material-symbols-outlined text-[22px]">school</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[15px] font-bold leading-tight">UniIdeas</span>
              <span className="text-[11px] text-[#6b7280]">Admin Portal</span>
            </div>
          </div>

          {/* Nav items */}
          <nav className="space-y-1 text-[13px]">
            <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[#6b7280] hover:bg-[#f3f4f6]">
              <span className="material-symbols-outlined text-[18px]">dashboard</span>
              <span>Dashboard</span>
            </button>
            <button className="flex w-full items-center gap-3 rounded-lg bg-primary/10 px-3 py-2 text-[13px] font-medium text-primary">
              <span className="material-symbols-outlined text-[18px]">tune</span>
              <span>System Config</span>
            </button>
            <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[#6b7280] hover:bg-[#f3f4f6]">
              <span className="material-symbols-outlined text-[18px]">lightbulb</span>
              <span>Ideas</span>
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
        </div>

        {/* Bottom */}
        <div className="space-y-2 text-[12px]">
          <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[#6b7280] hover:bg-[#f3f4f6]">
            <span className="material-symbols-outlined text-[18px]">logout</span>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex flex-1 flex-col bg-[#f5f6fb] px-8 py-6">
        {/* Breadcrumb */}
        <nav className="mb-3 text-[11px] font-medium text-[#9ca3af]">
          <ol className="flex items-center gap-1">
            <li className="text-[#6b7280]">Home</li>
            <li>›</li>
            <li className="text-[#6b7280]">Admin</li>
            <li>›</li>
            <li className="text-primary">Configuration</li>
          </ol>
        </nav>

        {/* Page title */}
        <header className="mb-5">
          <h1 className="text-2xl font-bold leading-snug">System Configuration</h1>
          <p className="mt-1 text-[13px] text-[#6b7280]">
            Manage academic year settings and user access controls.
          </p>
        </header>

        <div className="space-y-6">
          {/* Academic Year Deadlines */}
          <section className="rounded-xl border border-[#e2e5ef] bg-white px-6 py-5 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px] text-primary">calendar_month</span>
              <div>
                <h2 className="text-[14px] font-semibold">Academic Year Deadlines</h2>
                <p className="text-[12px] text-[#6b7280]">
                  Set the strict cutoff dates for idea submission and final processing.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div className="grid flex-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#6b7280]">
                    Closure Date for Ideas
                  </label>
                  <div className="flex h-10 items-center justify-between rounded-lg border border-[#d1d5db] bg-[#f9fafb] px-3 text-[13px]">
                    <span>11/30/2023</span>
                    <span className="material-symbols-outlined text-[18px] text-[#9ca3af]">calendar_today</span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#9ca3af]">
                    Staff cannot submit new ideas after this date.
                  </p>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[#6b7280]">
                    Final System Closure
                  </label>
                  <div className="flex h-10 items-center justify-between rounded-lg border border-[#d1d5db] bg-[#f9fafb] px-3 text-[13px]">
                    <span>12/15/2023</span>
                    <span className="material-symbols-outlined text-[18px] text-[#9ca3af]">calendar_today</span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#9ca3af]">
                    All processing and commenting is disabled.
                  </p>
                </div>
              </div>

              <button className="mt-2 flex h-10 items-center justify-center rounded-lg bg-primary px-4 text-[13px] font-semibold text-white shadow-sm hover:bg-blue-700">
                <span className="material-symbols-outlined mr-1 text-[18px]">save</span>
                Update Dates
              </button>
            </div>
          </section>

          {/* Account Management */}
          <section className="rounded-xl border border-[#e2e5ef] bg-white px-6 py-5 shadow-sm">
            <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px] text-primary">group</span>
                <div>
                  <h2 className="text-[14px] font-semibold">Account Management</h2>
                  <p className="text-[12px] text-[#6b7280]">
                    Manage user roles and system access.
                  </p>
                </div>
              </div>
              <div className="flex flex-1 items-center justify-end gap-3">
                <div className="relative hidden max-w-xs flex-1 md:block">
                  <span className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-[#9ca3af]">
                    search
                  </span>
                  <input
                    className="h-9 w-full rounded-lg border border-[#e2e5ef] bg-[#f9fafb] pl-9 pr-3 text-[12px] text-[#111318] placeholder:text-[#9ca3af] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="Search users..."
                  />
                </div>
                <button className="flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-[12px] font-semibold text-white shadow-sm hover:bg-blue-700">
                  <span className="material-symbols-outlined mr-1 text-[18px]">add</span>
                  Create Account
                </button>
              </div>
            </div>

            {/* Table header */}
            <div className="mt-2 overflow-hidden rounded-xl border border-[#e5e7eb]">
              <div className="grid grid-cols-[2fr,1.2fr,1.6fr,1fr,0.9fr] bg-[#f9fafb] px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-[#9ca3af]">
                <span>User</span>
                <span>Role</span>
                <span>Department</span>
                <span>Status</span>
                <span className="text-right">Actions</span>
              </div>

              {/* Rows */}
              <div className="divide-y divide-[#f1f5f9] text-[13px]">
                {/* Row 1 */}
                <div className="grid grid-cols-[2fr,1.2fr,1.6fr,1fr,0.9fr] items-center px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e5edff] text-[11px] font-semibold text-[#2563eb]">
                      JS
                    </div>
                    <div>
                      <p className="font-semibold text-[#111318]">Dr. Jane Smith</p>
                      <p className="text-[11px] text-[#6b7280]">jane.smith@univ.edu</p>
                    </div>
                  </div>
                  <div>
                    <span className="inline-flex rounded-full bg-[#f5e8ff] px-2 py-0.5 text-[11px] font-semibold text-[#7c3aed]">
                      QA Manager
                    </span>
                  </div>
                  <div className="text-[12px] text-[#4b5563]">Computer Science</div>
                  <div className="flex items-center gap-1 text-[12px] text-[#16a34a]">
                    <span className="h-2 w-2 rounded-full bg-[#16a34a]" />
                    Active
                  </div>
                  <div className="text-right text-[12px] text-primary">Edit</div>
                </div>

                {/* Row 2 */}
                <div className="grid grid-cols-[2fr,1.2fr,1.6fr,1fr,0.9fr] items-center px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#fee2e2] text-[11px] font-semibold text-[#b91c1c]">
                      RB
                    </div>
                    <div>
                      <p className="font-semibold text-[#111318]">Robert Brown</p>
                      <p className="text-[11px] text-[#6b7280]">rbrown@univ.edu</p>
                    </div>
                  </div>
                  <div>
                    <span className="inline-flex rounded-full bg-[#dcfce7] px-2 py-0.5 text-[11px] font-semibold text-[#15803d]">
                      Staff
                    </span>
                  </div>
                  <div className="text-[12px] text-[#4b5563]">Facilities</div>
                  <div className="flex items-center gap-1 text-[12px] text-[#16a34a]">
                    <span className="h-2 w-2 rounded-full bg-[#16a34a]" />
                    Active
                  </div>
                  <div className="text-right text-[12px] text-primary">Edit</div>
                </div>

                {/* Row 3 */}
                <div className="grid grid-cols-[2fr,1.2fr,1.6fr,1fr,0.9fr] items-center px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e0f2fe] text-[11px] font-semibold text-[#0369a1]">
                      AL
                    </div>
                    <div>
                      <p className="font-semibold text-[#111318]">Alice Lee</p>
                      <p className="text-[11px] text-[#6b7280]">alice.lee@univ.edu</p>
                    </div>
                  </div>
                  <div>
                    <span className="inline-flex rounded-full bg-[#dbeafe] px-2 py-0.5 text-[11px] font-semibold text-[#1d4ed8]">
                      Admin
                    </span>
                  </div>
                  <div className="text-[12px] text-[#4b5563]">IT Services</div>
                  <div className="flex items-center gap-1 text-[12px] text-[#9ca3af]">
                    <span className="h-2 w-2 rounded-full bg-[#9ca3af]" />
                    Inactive
                  </div>
                  <div className="text-right text-[12px] text-primary">Edit</div>
                </div>

                {/* Row 4 */}
                <div className="grid grid-cols-[2fr,1.2fr,1.6fr,1fr,0.9fr] items-center px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#fef3c7] text-[11px] font-semibold text-[#a16207]">
                      MK
                    </div>
                    <div>
                      <p className="font-semibold text-[#111318]">Michael King</p>
                      <p className="text-[11px] text-[#6b7280]">mking@univ.edu</p>
                    </div>
                  </div>
                  <div>
                    <span className="inline-flex rounded-full bg-[#dcfce7] px-2 py-0.5 text-[11px] font-semibold text-[#15803d]">
                      Staff
                    </span>
                  </div>
                  <div className="text-[12px] text-[#4b5563]">Engineering</div>
                  <div className="flex items-center gap-1 text-[12px] text-[#16a34a]">
                    <span className="h-2 w-2 rounded-full bg-[#16a34a]" />
                    Active
                  </div>
                  <div className="text-right text-[12px] text-primary">Edit</div>
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between bg-[#f9fafb] px-4 py-2 text-[11px] text-[#6b7280]">
                <span>Showing 4 of 24 accounts</span>
                <div className="flex items-center gap-2">
                  <button className="rounded border border-[#d1d5db] bg-white px-3 py-1 text-[11px] text-[#6b7280] hover:bg-gray-50">
                    Previous
                  </button>
                  <button className="rounded border border-[#d1d5db] bg-white px-3 py-1 text-[11px] text-[#6b7280] hover:bg-gray-50">
                    Next
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}

export default AdminConfig

