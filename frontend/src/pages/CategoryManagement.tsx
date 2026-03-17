const CategoryManagement = () => {
  return (
    <div className="min-h-screen bg-[#f3f4fb] text-[#111318] font-display">
      {/* Top bar */}
      <header className="flex items-center justify-between border-b border-[#e2e5ef] bg-white px-10 py-3">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white">
              <span className="material-symbols-outlined text-[20px]">lightbulb</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[14px] font-bold">UniIdeas Portal</span>
            </div>
          </div>
          <nav className="hidden items-center gap-6 text-[13px] font-medium text-[#6b7280] md:flex">
            <button className="hover:text-primary">Dashboard</button>
            <button className="hover:text-primary">Ideas</button>
            <button className="relative text-primary">
              Categories
              <span className="absolute -bottom-1 left-0 h-[3px] w-full rounded-full bg-primary" />
            </button>
            <button className="hover:text-primary">Users</button>
            <button className="hover:text-primary">Reports</button>
          </nav>
        </div>
        <div className="flex items-center gap-3 text-[12px]">
          <div className="hidden text-right md:block">
            <p className="text-[13px] font-semibold">Sarah Jenkins</p>
            <p className="text-[11px] text-[#6b7280]">QA Manager</p>
          </div>
          <div
            className="h-8 w-8 rounded-full bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage:
                'url("https://images.pexels.com/photos/1181519/pexels-photo-1181519.jpeg?auto=compress&cs=tinysrgb&w=200")',
            }}
          />
        </div>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col gap-5 px-6 py-6">
        {/* Breadcrumb */}
        <nav className="text-[11px] font-medium text-[#9ca3af]">
          <ol className="flex items-center gap-1">
            <li className="text-[#6b7280]">Home</li>
            <li>›</li>
            <li className="text-[#6b7280]">QA Manager</li>
            <li>›</li>
            <li className="text-primary">Categories</li>
          </ol>
        </nav>

        {/* Title */}
        <header className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold leading-snug">Category Management</h1>
            <p className="mt-1 text-[13px] text-[#6b7280]">
              Organize improvement ideas into distinct topics and manage submissions.
            </p>
          </div>
          <button className="flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-[12px] font-semibold text-white shadow-sm hover:bg-blue-700">
            <span className="material-symbols-outlined mr-1 text-[18px]">add</span>
            Add New Category
          </button>
        </header>

        {/* Filter bar */}
        <section className="flex flex-col items-stretch gap-3 rounded-xl border border-[#e2e5ef] bg-white px-5 py-4 shadow-sm md:flex-row md:items-center md:justify-between">
          <div className="relative w-full max-w-sm">
            <span className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-[#9ca3af]">
              search
            </span>
            <input
              className="h-9 w-full rounded-lg border border-[#e2e5ef] bg-[#f9fafb] pl-9 pr-3 text-[12px] text-[#111318] placeholder:text-[#9ca3af] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              placeholder="Search categories..."
            />
          </div>
          <div className="flex items-center gap-3 text-[12px]">
            <button className="flex items-center gap-1 rounded-lg border border-[#e2e5ef] bg-white px-3 py-2 text-[#374151] hover:bg-gray-50">
              <span className="material-symbols-outlined text-[18px]">swap_vert</span>
              Sort By
            </button>
            <span className="rounded-full bg-[#f3f4f6] px-3 py-1 text-[11px] text-[#6b7280]">
              Showing 5 of 5 categories
            </span>
          </div>
        </section>

        {/* Categories table */}
        <section className="overflow-hidden rounded-xl border border-[#e2e5ef] bg-white shadow-sm">
          <div className="grid grid-cols-[2.2fr,1.6fr,1.4fr,1.2fr,0.8fr] bg-[#f9fafb] px-5 py-2 text-[11px] font-semibold uppercase tracking-wide text-[#9ca3af]">
            <span>Category Name</span>
            <span>Created By</span>
            <span>Created Date</span>
            <span>Idea Count</span>
            <span className="text-right">Actions</span>
          </div>

          <div className="divide-y divide-[#f1f5f9] text-[13px]">
            {/* Row helper */}
            {[
              {
                color: 'bg-[#e0f2fe] text-[#0369a1]',
                icon: 'apartment',
                name: 'Campus Facilities',
                person: 'John Doe',
                date: 'Oct 24, 2023',
                ideas: '12 Ideas',
              },
              {
                color: 'bg-[#f3e8ff] text-[#7c3aed]',
                icon: 'devices',
                name: 'IT Support',
                person: 'Jane Smith',
                date: 'Nov 02, 2023',
                ideas: '0 Ideas',
              },
              {
                color: 'bg-[#dcfce7] text-[#15803d]',
                icon: 'menu_book',
                name: 'Curriculum Dev',
                person: 'Admin User',
                date: 'Sep 15, 2023',
                ideas: '45 Ideas',
              },
              {
                color: 'bg-[#ffedd5] text-[#c05621]',
                icon: 'event',
                name: 'Student Events',
                person: 'Sarah Lee',
                date: 'Dec 01, 2023',
                ideas: '3 Ideas',
              },
              {
                color: 'bg-[#fee2e2] text-[#b91c1c]',
                icon: 'local_library',
                name: 'Library Services',
                person: 'Mike Brown',
                date: 'Jan 10, 2024',
                ideas: '0 Ideas',
              },
            ].map((row) => (
              <div
                key={row.name}
                className="grid grid-cols-[2.2fr,1.6fr,1.4fr,1.2fr,0.8fr] items-center px-5 py-3"
              >
                {/* Category name */}
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-lg ${row.color}`}
                  >
                    <span className="material-symbols-outlined text-[18px]">{row.icon}</span>
                  </div>
                  <span className="text-[13px] font-semibold text-[#111318]">{row.name}</span>
                </div>

                {/* Created by */}
                <div className="flex items-center gap-2 text-[12px] text-[#4b5563]">
                  <div className="h-7 w-7 rounded-full bg-[#e5e7eb]" />
                  <span>{row.person}</span>
                </div>

                {/* Created date */}
                <div className="text-[12px] text-[#4b5563]">{row.date}</div>

                {/* Idea count */}
                <div>
                  <span className="inline-flex rounded-full bg-[#eef2ff] px-3 py-1 text-[11px] font-semibold text-[#4f46e5]">
                    {row.ideas}
                  </span>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-3 text-[#9ca3af]">
                  <button className="hover:text-red-500" aria-label="Delete category">
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                  <button className="hover:text-primary" aria-label="Edit category">
                    <span className="material-symbols-outlined text-[18px]">edit</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between bg-[#f9fafb] px-5 py-2 text-[11px] text-[#6b7280]">
            <span>Showing 1 to 5 of 5 results</span>
            <div className="flex items-center gap-2">
              <button className="rounded border border-[#d1d5db] bg-white px-2.5 py-1 text-[11px] hover:bg-gray-50">
                &lt;
              </button>
              <button className="rounded bg-primary px-2.5 py-1 text-[11px] font-semibold text-white">
                1
              </button>
              <button className="rounded border border-[#d1d5db] bg-white px-2.5 py-1 text-[11px] hover:bg-gray-50">
                &gt;
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}

export default CategoryManagement

