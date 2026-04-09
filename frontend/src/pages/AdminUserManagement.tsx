import { useEffect, useState } from 'react'
import AppShell from '../components/AppShell'
import { api } from '../services/api'

type Department = {
  id: string
  name: string
}

type Staff = {
  id: string
  email: string
  displayName: string
  role: 'ADMIN' | 'QA_MANAGER' | 'QA_COORDINATOR' | 'STAFF'
  status: 'ACTIVE' | 'DISABLED'
  departmentId?: { id?: string; name?: string } | null
}

type StaffRoleFilter = Staff['role'] | ''
type StaffStatusFilter = Staff['status'] | ''
const UNASSIGNED_DEPARTMENT_VALUE = '__UNASSIGNED__'

export default function AdminUserManagement() {
  const [staff, setStaff] = useState<Staff[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [staffDepartmentSelection, setStaffDepartmentSelection] = useState<Record<string, string>>({})
  const [query, setQuery] = useState('')
  const [staffRoleFilter, setStaffRoleFilter] = useState<StaffRoleFilter>('')
  const [staffStatusFilter, setStaffStatusFilter] = useState<StaffStatusFilter>('')
  const [staffDepartmentFilter, setStaffDepartmentFilter] = useState('')
  const [staffLoading, setStaffLoading] = useState(true)
  const [updatingDepartmentUserId, setUpdatingDepartmentUserId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const loadDepartments = async () => {
    const res = await api.get<{ data: Department[] }>('/api/admin/org/departments?limit=100&sort=name')
    setDepartments(Array.isArray(res?.data) ? res.data : [])
  }

  const loadStaff = async (filters?: {
    q?: string
    role?: StaffRoleFilter
    status?: StaffStatusFilter
    departmentId?: string
  }) => {
    setStaffLoading(true)
    setError(null)
    try {
      const q = filters?.q ?? query
      const role = filters?.role ?? staffRoleFilter
      const status = filters?.status ?? staffStatusFilter
      const departmentId = filters?.departmentId ?? staffDepartmentFilter
      const params = new URLSearchParams()
      params.set('limit', '20')
      if (q.trim()) params.set('q', q.trim())
      if (role) params.set('role', role)
      if (status) params.set('status', status)
      if (departmentId) params.set('departmentId', departmentId)
      const res = await api.get<{ data: Staff[] }>(`/api/admin/org/staff?${params.toString()}`)
      const items = Array.isArray(res?.data) ? res.data : []
      setStaff(items)
      const nextSelections: Record<string, string> = {}
      for (const user of items) {
        if (user.role === 'STAFF' || user.role === 'QA_COORDINATOR') {
          nextSelections[user.id] = user.departmentId?.id || UNASSIGNED_DEPARTMENT_VALUE
        }
      }
      setStaffDepartmentSelection(nextSelections)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load staff')
    } finally {
      setStaffLoading(false)
    }
  }

  useEffect(() => {
    void (async () => {
      const results = await Promise.allSettled([loadDepartments(), loadStaff()])
      const rejected = results.find((result) => result.status === 'rejected')
      if (rejected?.status === 'rejected') {
        setError(rejected.reason instanceof Error ? rejected.reason.message : 'Failed to load user data')
      }
    })()
  }, [])

  const toggleStaffStatus = (user: Staff) => {
    void (async () => {
      setError(null)
      try {
        const nextStatus = user.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE'
        await api.patch(`/api/admin/org/staff/${user.id}/status`, { status: nextStatus })
        await loadStaff()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update staff status')
      }
    })()
  }

  const updateUserDepartment = (user: Staff) => {
    const selectedDepartment = staffDepartmentSelection[user.id]
    if (!selectedDepartment) {
      setError('Please select a department')
      return
    }

    const currentDepartment = user.departmentId?.id || UNASSIGNED_DEPARTMENT_VALUE
    if (selectedDepartment === currentDepartment) {
      return
    }

    void (async () => {
      setUpdatingDepartmentUserId(user.id)
      setError(null)
      try {
        await api.patch(`/api/admin/org/staff/${user.id}`, {
          departmentId: selectedDepartment === UNASSIGNED_DEPARTMENT_VALUE ? null : selectedDepartment,
        })
        await loadStaff()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update department')
      } finally {
        setUpdatingDepartmentUserId(null)
      }
    })()
  }

  return (
    <AppShell>
      <main className="mx-auto w-full max-w-[1500px] px-3 py-4 md:px-8 md:py-6">
        <header className="mb-5">
          <h1 className="text-4xl font-extrabold leading-tight text-[#243056]">User Management</h1>
          <p className="mt-1 text-sm text-[#6b7280]">Search, filter, and manage user account status.</p>
        </header>

        <section className="rounded-2xl border border-[#d8dbef] bg-[#dde1fb] px-4 py-4 shadow-sm md:px-5 md:py-5">
          <form
            className="mb-4 grid gap-2 md:grid-cols-[2fr,1fr,1fr,1.2fr,auto,auto]"
            onSubmit={(e) => {
              e.preventDefault()
              void loadStaff()
            }}
          >
            <input
              className="h-10 rounded-lg border border-[#d1d5db] bg-white px-3 text-sm"
              placeholder="Search users..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <select
              className="h-10 rounded-lg border border-[#d1d5db] bg-white px-3 text-sm"
              value={staffRoleFilter}
              onChange={(e) => setStaffRoleFilter(e.target.value as StaffRoleFilter)}
            >
              <option value="">All roles</option>
              <option value="ADMIN">ADMIN</option>
              <option value="QA_MANAGER">QA_MANAGER</option>
              <option value="QA_COORDINATOR">QA_COORDINATOR</option>
              <option value="STAFF">STAFF</option>
            </select>
            <select
              className="h-10 rounded-lg border border-[#d1d5db] bg-white px-3 text-sm"
              value={staffStatusFilter}
              onChange={(e) => setStaffStatusFilter(e.target.value as StaffStatusFilter)}
            >
              <option value="">All status</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="DISABLED">DISABLED</option>
            </select>
            <select
              className="h-10 rounded-lg border border-[#d1d5db] bg-white px-3 text-sm"
              value={staffDepartmentFilter}
              onChange={(e) => setStaffDepartmentFilter(e.target.value)}
            >
              <option value="">All departments</option>
              {departments.map((department) => (
                <option key={department.id} value={department.id}>{department.name}</option>
              ))}
            </select>
            <button type="submit" className="h-10 rounded-lg border border-[#d1d5db] bg-white px-3 text-sm">Search</button>
            <button
              type="button"
              className="h-10 rounded-lg border border-[#d1d5db] bg-white px-3 text-sm"
              onClick={() => {
                setQuery('')
                setStaffRoleFilter('')
                setStaffStatusFilter('')
                setStaffDepartmentFilter('')
                void loadStaff({ q: '', role: '', status: '', departmentId: '' })
              }}
            >
              Reset
            </button>
          </form>

          {error ? <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div> : null}

          <div className="overflow-x-auto rounded-xl border border-[#e5e7eb] dark:border-gray-700">
            <table className="min-w-[1280px] w-full table-fixed text-[13px]">
              <colgroup>
                <col className="w-[26%]" />
                <col className="w-[14%]" />
                <col className="w-[18%]" />
                <col className="w-[10%]" />
                <col className="w-[10%]" />
                <col className="w-[22%]" />
              </colgroup>
              <thead className="bg-[#f9fafb] dark:bg-[#0f172a]">
                <tr className="text-[11px] font-semibold uppercase tracking-wide text-[#9ca3af]">
                  <th className="px-4 py-2 text-left">User</th>
                  <th className="px-4 py-2 text-left">Role</th>
                  <th className="px-4 py-2 text-left">Department</th>
                  <th className="px-4 py-2 text-left">Status</th>
                  <th className="px-4 py-2 text-right">Actions</th>
                  <th className="px-4 py-2 text-right">Department Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1f5f9]">
                {staffLoading ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-3 text-[#6b7280]">Loading users...</td>
                  </tr>
                ) : staff.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-3 text-[#6b7280]">No users found.</td>
                  </tr>
                ) : staff.map((user) => {
                  const canEditDepartment = user.role === 'STAFF' || user.role === 'QA_COORDINATOR'
                  const selectedDepartment = staffDepartmentSelection[user.id] || UNASSIGNED_DEPARTMENT_VALUE
                  const currentDepartment = user.departmentId?.id || UNASSIGNED_DEPARTMENT_VALUE
                  const isDepartmentChanged = selectedDepartment !== currentDepartment
                  return (
                    <tr key={user.id}>
                      <td className="px-4 py-3 align-middle">
                        <p className="font-semibold text-[#111318]">{user.displayName}</p>
                        <p className="text-[11px] text-[#6b7280]">{user.email}</p>
                      </td>
                      <td className="px-4 py-3 align-middle">{user.role}</td>
                      <td className="px-4 py-3 align-middle">{user.departmentId?.name || '-'}</td>
                      <td className={`px-4 py-3 align-middle ${user.status === 'ACTIVE' ? 'text-[#16a34a]' : 'text-[#9ca3af]'}`}>{user.status}</td>
                      <td className="px-4 py-3 text-right align-middle">
                        <button type="button" className="text-[12px] text-primary" onClick={() => toggleStaffStatus(user)}>
                          {user.status === 'ACTIVE' ? 'Disable' : 'Enable'}
                        </button>
                      </td>
                      <td className="px-4 py-3 align-middle">
                        {canEditDepartment ? (
                          <div className="flex items-center justify-end gap-2">
                            <select
                              className="h-10 w-full max-w-[300px] rounded-lg border border-[#d1d5db] bg-white px-3 text-sm leading-6"
                              value={selectedDepartment}
                              onChange={(e) =>
                                setStaffDepartmentSelection((prev) => ({
                                  ...prev,
                                  [user.id]: e.target.value,
                                }))}
                            >
                              <option value={UNASSIGNED_DEPARTMENT_VALUE}>None (unassigned)</option>
                              {departments.map((department) => (
                                <option key={department.id} value={department.id}>
                                  {department.name}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              className="rounded bg-primary px-2 py-1 text-[11px] font-semibold text-white disabled:opacity-60"
                              disabled={updatingDepartmentUserId === user.id || !isDepartmentChanged}
                              onClick={() => updateUserDepartment(user)}
                            >
                              {updatingDepartmentUserId === user.id ? 'Saving...' : 'Save'}
                            </button>
                          </div>
                        ) : (
                          <div className="text-right text-[11px] text-[#9ca3af]">-</div>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </AppShell>
  )
}
