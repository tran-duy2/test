import { useEffect, useState, type FormEvent } from 'react'
import AppShell from '../components/AppShell'
import { api } from '../services/api'

type Department = {
  id: string
  code: string
  name: string
  description?: string | null
  adminEnabled?: boolean
  systemDisabledReason?: 'NONE' | 'NO_COORDINATOR'
  disabledReason?: 'NONE' | 'NO_COORDINATOR' | 'MANUAL'
  coordinator?: { id: string; displayName: string; status?: string } | null
  isActive?: boolean
}

type Staff = {
  id: string
  displayName: string
  role?: 'ADMIN' | 'QA_MANAGER' | 'QA_COORDINATOR' | 'STAFF'
  status?: 'ACTIVE' | 'DISABLED'
  departmentId?: { id?: string; name?: string; code?: string } | null
}

const NONE_COORDINATOR_VALUE = '__NONE__'

const DepartmentManagementAdmin = () => {
  const [departments, setDepartments] = useState<Department[]>([])
  const [activeStaffCandidates, setActiveStaffCandidates] = useState<Staff[]>([])
  const [deptCoordinatorSelection, setDeptCoordinatorSelection] = useState<Record<string, string>>({})
  const [assigningDeptId, setAssigningDeptId] = useState<string | null>(null)
  const [togglingDeptId, setTogglingDeptId] = useState<string | null>(null)
  const [newDeptCode, setNewDeptCode] = useState('')
  const [newDeptName, setNewDeptName] = useState('')
  const [newDeptDescription, setNewDeptDescription] = useState('')
  const [creatingDepartment, setCreatingDepartment] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadDepartments = async () => {
    const res = await api.get<{ data: Department[] }>('/api/admin/org/departments?limit=100&sort=name')
    setDepartments(Array.isArray(res?.data) ? res.data : [])
  }

  const loadActiveStaffCandidates = async () => {
    const res = await api.get<{ data: Staff[] }>('/api/admin/org/staff?role=QA_COORDINATOR&status=ACTIVE&limit=200')
    setActiveStaffCandidates(Array.isArray(res?.data) ? res.data : [])
  }

  const reloadDepartmentManagementData = async () => {
    await Promise.all([loadDepartments(), loadActiveStaffCandidates()])
  }

  useEffect(() => {
    void (async () => {
      setLoading(true)
      setError(null)
      try {
        await reloadDepartmentManagementData()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load department management data')
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  const onCreateDepartment = (e: FormEvent) => {
    e.preventDefault()
    if (!newDeptCode.trim() || !newDeptName.trim()) return

    void (async () => {
      setCreatingDepartment(true)
      setError(null)
      try {
        await api.post('/api/admin/org/departments', {
          code: newDeptCode.trim().toUpperCase(),
          name: newDeptName.trim(),
          description: newDeptDescription.trim() || null,
        })
        setNewDeptCode('')
        setNewDeptName('')
        setNewDeptDescription('')
        await reloadDepartmentManagementData()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create department')
      } finally {
        setCreatingDepartment(false)
      }
    })()
  }

  const onAssignCoordinator = (departmentId: string, requestedStaffId?: string) => {
    const targetStaffId = requestedStaffId ?? deptCoordinatorSelection[departmentId] ?? ''

    void (async () => {
      setAssigningDeptId(departmentId)
      setError(null)
      try {
        if (!targetStaffId) {
          setError('Please select a QA Coordinator for this department')
          return
        }

        await api.post(`/api/admin/org/departments/${departmentId}/coordinator`, {
          staffId: targetStaffId === NONE_COORDINATOR_VALUE ? null : targetStaffId,
        })
        setDeptCoordinatorSelection((prev) => ({ ...prev, [departmentId]: '' }))
        await reloadDepartmentManagementData()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to assign QA Coordinator')
      } finally {
        setAssigningDeptId(null)
      }
    })()
  }

  const onToggleDepartmentState = (department: Department) => {
    void (async () => {
      setTogglingDeptId(department.id)
      setError(null)
      try {
        if (department.adminEnabled === false) {
          await api.patch(`/api/admin/org/departments/${department.id}/activate`, {})
        } else {
          await api.patch(`/api/admin/org/departments/${department.id}/deactivate`, {})
        }
        await reloadDepartmentManagementData()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update department state')
      } finally {
        setTogglingDeptId(null)
      }
    })()
  }

  const getCoordinatorCandidates = () => {
    return [...activeStaffCandidates]
      .filter((staffItem) => staffItem.role === 'QA_COORDINATOR')
      .filter((staffItem) => !staffItem.departmentId?.id)
      .sort((left, right) => {
        return left.displayName.localeCompare(right.displayName)
      })
  }

  const getDepartmentStatus = (department: Department) => {
    if (department.isActive) {
      return { text: 'ACTIVE', className: 'text-[#16a34a]' }
    }
    if (department.disabledReason === 'MANUAL' || department.adminEnabled === false) {
      return { text: 'INACTIVE (Disabled by admin)', className: 'text-[#b91c1c]' }
    }
    if (department.disabledReason === 'NO_COORDINATOR' || department.systemDisabledReason === 'NO_COORDINATOR') {
      return { text: 'INACTIVE (Missing QA Coordinator)', className: 'text-[#b45309]' }
    }
    return { text: 'INACTIVE', className: 'text-[#6b7280]' }
  }

  return (
    <AppShell>
      <main className="mx-auto w-full max-w-[1500px] px-3 py-4 md:px-8 md:py-6">
        <header className="mb-5">
          <h1 className="text-4xl font-extrabold leading-tight text-[#243056]">Department Management</h1>
          <p className="mt-1 text-sm text-[#6b7280]">Create departments and assign QA Coordinator for each department.</p>
        </header>

        {error && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
        {loading && <div className="mb-4 text-sm text-[#6b7280]">Loading department management data...</div>}

        <section className="rounded-2xl border border-[#e2e5ef] bg-white px-4 py-4 shadow-sm md:px-5 md:py-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold text-[#2c355f]">Departments</h2>
            <button type="button" className="rounded-lg border bg-[#eef2ff] px-3 py-1.5 text-xs font-semibold text-primary" onClick={() => void reloadDepartmentManagementData()}>Refresh</button>
          </div>

          <form className="mb-4 grid gap-2 md:grid-cols-4" onSubmit={onCreateDepartment}>
            <input className="h-10 rounded-lg border border-[#d1d5db] px-3 text-sm" placeholder="Department code (e.g. IT)" value={newDeptCode} onChange={(e) => setNewDeptCode(e.target.value)} />
            <input className="h-10 rounded-lg border border-[#d1d5db] px-3 text-sm" placeholder="Department name" value={newDeptName} onChange={(e) => setNewDeptName(e.target.value)} />
            <input className="h-10 rounded-lg border border-[#d1d5db] px-3 text-sm" placeholder="Description (optional)" value={newDeptDescription} onChange={(e) => setNewDeptDescription(e.target.value)} />
            <button disabled={creatingDepartment} className="h-10 rounded-xl bg-primary px-3 text-sm font-semibold text-white disabled:opacity-60">
              {creatingDepartment ? 'Creating...' : 'Create Department'}
            </button>
          </form>

          <div className="overflow-x-auto rounded-xl border border-[#e5e7eb] dark:border-gray-700">
            <table className="min-w-[1080px] w-full table-fixed text-[13px]">
              <colgroup>
                <col className="w-[30%]" />
                <col className="w-[18%]" />
                <col className="w-[20%]" />
                <col className="w-[12%]" />
                <col className="w-[20%]" />
              </colgroup>
              <thead className="bg-[#f9fafb] dark:bg-[#0f172a]">
                <tr className="text-[11px] font-semibold uppercase tracking-wide text-[#9ca3af]">
                  <th className="px-5 py-2 text-left">Department</th>
                  <th className="px-5 py-2 text-left">QA Coordinator</th>
                  <th className="px-5 py-2 text-left">Status</th>
                  <th className="px-5 py-2 text-left">State Control</th>
                  <th className="px-5 py-2 text-right">Assign</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1f5f9]">
                {departments.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-3 text-[#6b7280]">No departments found.</td>
                  </tr>
                ) : departments.map((department) => {
                  const currentCoordinator = department.coordinator ?? null
                  const selectedCoordinator = deptCoordinatorSelection[department.id] ?? ''
                  const candidateStaff = getCoordinatorCandidates()
                  const isDepartmentAdminDisabled = (department.disabledReason === 'MANUAL') || department.adminEnabled === false
                  const status = getDepartmentStatus(department)
                  return (
                    <tr key={department.id}>
                      <td className="px-5 py-3.5 align-middle">
                        <p className="font-semibold">
                          {department.name} <span className="text-[11px] text-[#6b7280]">({department.code})</span>
                        </p>
                        {department.description ? <p className="text-[11px] text-[#6b7280]">{department.description}</p> : null}
                      </td>
                      <td className="px-5 py-3.5 align-middle">{currentCoordinator?.displayName || '-'}</td>
                      <td className={`px-5 py-3.5 align-middle text-[11px] font-semibold ${status.className}`}>{status.text}</td>
                      <td className="px-5 py-3.5 align-middle">
                        <button
                          type="button"
                          className={`rounded px-2 py-1 text-[11px] font-semibold text-white disabled:opacity-60 ${department.adminEnabled === false ? 'bg-emerald-600' : 'bg-[#ef4444]'}`}
                          disabled={togglingDeptId === department.id}
                          onClick={() => onToggleDepartmentState(department)}
                        >
                          {togglingDeptId === department.id
                            ? 'Saving...'
                            : department.adminEnabled === false
                              ? 'Enable'
                              : 'Disable'}
                        </button>
                      </td>
                      <td className="px-5 py-3.5 align-middle">
                        <div className="flex items-center justify-end gap-2">
                          <select
                            className="h-10 w-full max-w-[360px] rounded-lg border border-[#d1d5db] bg-white px-3 text-sm leading-6"
                            value={selectedCoordinator}
                            onChange={(e) => setDeptCoordinatorSelection((prev) => ({ ...prev, [department.id]: e.target.value }))}
                            disabled={isDepartmentAdminDisabled}
                          >
                            <option value="">Select coordinator</option>
                            {currentCoordinator ? (
                              <option value={NONE_COORDINATOR_VALUE}>
                                None (remove current coordinator)
                              </option>
                            ) : null}
                            {candidateStaff.map((item) => (
                              <option key={item.id} value={item.id}>
                                {item.displayName}
                                {item.departmentId?.name ? ` (${item.departmentId.name})` : ''}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            className="rounded bg-primary px-2 py-1 text-[11px] font-semibold text-white disabled:opacity-60"
                            disabled={isDepartmentAdminDisabled || assigningDeptId === department.id || !selectedCoordinator}
                            onClick={() => onAssignCoordinator(department.id)}
                          >
                            {assigningDeptId === department.id ? 'Saving...' : 'Save'}
                          </button>
                        </div>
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

export default DepartmentManagementAdmin
