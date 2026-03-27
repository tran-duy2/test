import { type FormEvent, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import { clearAuthSession, getAuthUser } from '../utils/auth'
import ThemeToggle from '../components/ThemeToggle'

type Category = {
  id: string
  name: string
  description?: string | null
  createdAt?: string
}

const CategoryManagement = () => {
  const navigate = useNavigate()
  const authUser = getAuthUser()
  const [categories, setCategories] = useState<Category[]>([])
  const [search, setSearch] = useState('')
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [creating, setCreating] = useState(false)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadCategories = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.get<{ data: Category[] }>('/api/taxonomy/categories?limit=100&sort=name')
      setCategories(Array.isArray(res?.data) ? res.data : [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load categories')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadCategories()
  }, [])

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase()
    if (!keyword) return categories
    return categories.filter(
      (category) =>
        category.name.toLowerCase().includes(keyword) ||
        String(category.description || '')
          .toLowerCase()
          .includes(keyword)
    )
  }, [categories, search])

  const onCreate = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return

    void (async () => {
      setCreating(true)
      setError(null)
      try {
        await api.post('/api/taxonomy/categories', {
          name: name.trim(),
          description: description.trim() || null,
        })
        setName('')
        setDescription('')
        await loadCategories()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create category')
      } finally {
        setCreating(false)
      }
    })()
  }

  const onDelete = (id: string, categoryName: string) => {
    if (!window.confirm(`Delete category "${categoryName}"?`)) return

    void (async () => {
      setError(null)
      try {
        await api.delete(`/api/taxonomy/categories/${id}`)
        await loadCategories()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to delete category')
      }
    })()
  }

  const onStartEdit = (category: Category) => {
    setUpdatingId(category.id)
    setEditName(category.name)
    setEditDescription(category.description || '')
  }

  const onCancelEdit = () => {
    setUpdatingId(null)
    setEditName('')
    setEditDescription('')
  }

  const onSaveEdit = (id: string) => {
    if (!editName.trim()) return
    void (async () => {
      setError(null)
      try {
        await api.patch(`/api/taxonomy/categories/${id}`, {
          name: editName.trim(),
          description: editDescription.trim() || null,
        })
        onCancelEdit()
        await loadCategories()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update category')
      }
    })()
  }

  const formatDate = (value?: string) => {
    if (!value) return '-'
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return '-'
    return date.toLocaleDateString()
  }

  return (
    <div className="min-h-screen bg-[#f3f4fb] text-[#111318] font-display dark:bg-[#0b1220] dark:text-gray-100">
      <header className="flex flex-col items-start justify-between gap-3 border-b border-[#e2e5ef] bg-white px-4 py-3 dark:border-gray-700 dark:bg-[#111827] md:flex-row md:items-center md:px-10">
        <div className="flex flex-wrap items-center gap-3 md:gap-8">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white">
              <span className="material-symbols-outlined text-[20px]">lightbulb</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[14px] font-bold">UniIdeas Portal</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="rounded-lg border px-3 py-1 text-xs" onClick={() => navigate('/feed')}>Feed</button>
            <button className="rounded-lg border px-3 py-1 text-xs" onClick={() => navigate('/analytics')}>Analytics</button>
            <button className="rounded-lg border px-3 py-1 text-xs" onClick={() => navigate('/reports/export')}>Export</button>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            className="rounded-lg border px-3 py-1 text-xs"
            onClick={() => {
              clearAuthSession()
              navigate('/login')
            }}
          >
            Logout ({authUser?.displayName || 'User'})
          </button>
        </div>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col gap-5 px-4 py-5 md:px-6 md:py-6">
        <header className="flex flex-col items-start justify-between gap-4 md:flex-row">
          <div>
            <h1 className="text-2xl font-bold leading-snug">Category Management</h1>
            <p className="mt-1 text-[13px] text-[#6b7280]">
              Organize improvement ideas into distinct topics and manage submissions.
            </p>
          </div>
          <form className="grid w-full gap-2 sm:grid-cols-3 md:w-auto md:flex md:items-center" onSubmit={onCreate}>
            <input
              className="h-9 w-44 rounded-lg border border-[#e2e5ef] bg-white px-3 text-[12px]"
              placeholder="Category name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <input
              className="h-9 w-56 rounded-lg border border-[#e2e5ef] bg-white px-3 text-[12px]"
              placeholder="Description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <button
              disabled={creating}
              className="flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-[12px] font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60"
            >
              <span className="material-symbols-outlined mr-1 text-[18px]">add</span>
              {creating ? 'Adding...' : 'Add'}
            </button>
          </form>
        </header>

        <section className="flex flex-col items-stretch gap-3 rounded-xl border border-[#e2e5ef] bg-white px-5 py-4 shadow-sm md:flex-row md:items-center md:justify-between">
          <div className="relative w-full max-w-sm">
            <span className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-[#9ca3af]">
              search
            </span>
            <input
              className="h-9 w-full rounded-lg border border-[#e2e5ef] bg-[#f9fafb] pl-9 pr-3 text-[12px] text-[#111318] placeholder:text-[#9ca3af] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              placeholder="Search categories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <span className="rounded-full bg-[#f3f4f6] px-3 py-1 text-[11px] text-[#6b7280]">
            Showing {filtered.length} of {categories.length} categories
          </span>
        </section>

        {error && <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}

        <section className="overflow-x-auto rounded-xl border border-[#e2e5ef] bg-white dark:border-gray-700 dark:bg-[#111827] shadow-sm">
          <div className="grid min-w-[680px] grid-cols-[2.2fr,1.8fr,1fr] bg-[#f9fafb] dark:bg-[#0f172a] px-5 py-2 text-[11px] font-semibold uppercase tracking-wide text-[#9ca3af]">
            <span>Category Name</span>
            <span>Created Date</span>
            <span className="text-right">Actions</span>
          </div>

          <div className="divide-y divide-[#f1f5f9] text-[13px]">
            {loading ? (
              <div className="px-5 py-4 text-[#6b7280]">Loading categories...</div>
            ) : filtered.length === 0 ? (
              <div className="px-5 py-4 text-[#6b7280]">No categories found.</div>
            ) : (
              filtered.map((category) => (
                <div key={category.id} className="grid min-w-[680px] grid-cols-[2.2fr,1.8fr,1fr] items-center px-5 py-3">
                  <div className="flex flex-col">
                    {updatingId === category.id ? (
                      <>
                        <input
                          className="h-8 w-full rounded border border-[#e2e5ef] bg-white px-2 text-[12px]"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                        />
                        <input
                          className="mt-1 h-8 w-full rounded border border-[#e2e5ef] bg-white px-2 text-[12px]"
                          value={editDescription}
                          onChange={(e) => setEditDescription(e.target.value)}
                          placeholder="Description (optional)"
                        />
                      </>
                    ) : (
                      <>
                        <span className="text-[13px] font-semibold text-[#111318]">{category.name}</span>
                        {category.description ? (
                          <span className="text-[11px] text-[#6b7280]">{category.description}</span>
                        ) : null}
                      </>
                    )}
                  </div>
                  <div className="text-[12px] text-[#4b5563]">{formatDate(category.createdAt)}</div>
                  <div className="flex items-center justify-end gap-3 text-[#9ca3af]">
                    {updatingId === category.id ? (
                      <>
                        <button className="rounded border px-2 py-1 text-[11px] text-[#4b5563]" onClick={onCancelEdit}>
                          Cancel
                        </button>
                        <button
                          className="rounded bg-primary px-2 py-1 text-[11px] font-semibold text-white"
                          onClick={() => onSaveEdit(category.id)}
                        >
                          Save
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          className="hover:text-[#4b5563]"
                          aria-label="Edit category"
                          onClick={() => onStartEdit(category)}
                        >
                          <span className="material-symbols-outlined text-[18px]">edit</span>
                        </button>
                        <button
                          className="hover:text-red-500"
                          aria-label="Delete category"
                          onClick={() => onDelete(category.id, category.name)}
                        >
                          <span className="material-symbols-outlined text-[18px]">delete</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  )
}

export default CategoryManagement

