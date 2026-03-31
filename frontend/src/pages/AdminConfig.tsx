import { type FormEvent, useEffect, useMemo, useState } from 'react'
import { api } from '../services/api'
import AppShell from '../components/AppShell'

type AcademicYear = {
  id: string
  name: string
  startDate?: string | null
  closureDate: string
  finalClosureDate: string
  isActive?: boolean
}

type Department = {
  id: string
  code: string
  name: string
  description?: string | null
  isActive?: boolean
}

type Staff = {
  id: string
  email: string
  displayName: string
  role: 'ADMIN' | 'QA_MANAGER' | 'QA_COORDINATOR' | 'STAFF'
  status: 'ACTIVE' | 'DISABLED'
  departmentId?: { id?: string; name?: string; code?: string } | null
}

type DepartmentIdeaStat = {
  departmentId: string
  departmentCode: string
  departmentName: string
  ideasCount: number
}

type AdminSettingsTab = 'academic' | 'users' | 'system'
type ModerationReport = {
  id: string
  targetType: 'IDEA' | 'COMMENT'
  reason: string
  details?: string | null
  status: 'OPEN' | 'RESOLVED'
  resolutionAction?: string | null
  reportedBy?: { displayName?: string; email?: string } | null
  ideaId?: { id?: string; title?: string; isAnonymous?: boolean; authorId?: { displayName?: string; email?: string } | null } | null
  commentId?: { id?: string; content?: string; isAnonymous?: boolean; authorId?: { displayName?: string; email?: string } | null } | null
  createdAt?: string
}

type SystemConfig = {
  id: string
  siteName: string
  allowSelfRegistration: boolean
  maintenanceMode: boolean
  maxUploadFiles: number
  maxFileSizeMb: number
  defaultLocale: string
}

const AdminConfig = () => {
  const [activeYear, setActiveYear] = useState<AcademicYear | null>(null)
  const [closureDate, setClosureDate] = useState('')
  const [finalClosureDate, setFinalClosureDate] = useState('')
  const [savingDates, setSavingDates] = useState(false)
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([])
  const [newAcademicYearName, setNewAcademicYearName] = useState('')
  const [newAcademicYearStartDate, setNewAcademicYearStartDate] = useState('')
  const [newAcademicYearClosureDate, setNewAcademicYearClosureDate] = useState('')
  const [newAcademicYearFinalClosureDate, setNewAcademicYearFinalClosureDate] = useState('')
  const [creatingAcademicYear, setCreatingAcademicYear] = useState(false)

  const [systemConfig, setSystemConfig] = useState<SystemConfig | null>(null)
  const [savingSystemConfig, setSavingSystemConfig] = useState(false)

  const [staff, setStaff] = useState<Staff[]>([])
  const [query, setQuery] = useState('')
  const [staffLoading, setStaffLoading] = useState(true)
  const [staffError, setStaffError] = useState<string | null>(null)

  const [departments, setDepartments] = useState<Department[]>([])
  const [departmentStats, setDepartmentStats] = useState<DepartmentIdeaStat[]>([])
  const [coordinators, setCoordinators] = useState<Staff[]>([])
  const [activeStaffCandidates, setActiveStaffCandidates] = useState<Staff[]>([])
  const [deptCoordinatorSelection, setDeptCoordinatorSelection] = useState<Record<string, string>>({})
  const [assigningDeptId, setAssigningDeptId] = useState<string | null>(null)

  const [newDeptCode, setNewDeptCode] = useState('')
  const [newDeptName, setNewDeptName] = useState('')
  const [newDeptDescription, setNewDeptDescription] = useState('')
  const [creatingDepartment, setCreatingDepartment] = useState(false)

  const [createEmail, setCreateEmail] = useState('')
  const [createPassword, setCreatePassword] = useState('')
  const [createDisplayName, setCreateDisplayName] = useState('')
  const [createRole, setCreateRole] = useState<Staff['role']>('STAFF')
  const [createDepartmentId, setCreateDepartmentId] = useState('')
  const [creatingStaff, setCreatingStaff] = useState(false)
  const [importPayload, setImportPayload] = useState('')
  const [importing, setImporting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<AdminSettingsTab>('academic')
  const [reports, setReports] = useState<ModerationReport[]>([])
  const [loadingReports, setLoadingReports] = useState(false)
  const [resolvingReportId, setResolvingReportId] = useState<string | null>(null)

  const statsMap = useMemo(() => {
    return new Map(departmentStats.map((item) => [item.departmentId, item.ideasCount]))
  }, [departmentStats])

  const coordinatorByDepartment = useMemo(() => {
    const map = new Map<string, Staff>()
    coordinators.forEach((staffItem) => {
      const deptId = staffItem.departmentId?.id
      if (deptId) map.set(deptId, staffItem)
    })
    return map
  }, [coordinators])

  const loadActiveYear = async () => {
    const res = await api.get<{ data: AcademicYear }>('/api/governance/academic-years/active')
    const year = res?.data ?? null
    setActiveYear(year)
    setClosureDate(year?.closureDate ? year.closureDate.slice(0, 10) : '')
    setFinalClosureDate(year?.finalClosureDate ? year.finalClosureDate.slice(0, 10) : '')
  }

  const loadAcademicYears = async () => {
    const res = await api.get<{ data: AcademicYear[] }>('/api/governance/academic-years?limit=100&sort=-createdAt')
    setAcademicYears(Array.isArray(res?.data) ? res.data : [])
  }

  const loadSystemConfig = async () => {
    const res = await api.get<{ data: SystemConfig }>('/api/system-config')
    setSystemConfig(res?.data ?? null)
  }

  const loadModerationReports = async () => {
    setLoadingReports(true)
    try {
      const res = await api.get<{ data: ModerationReport[] }>('/api/moderation/reports?status=OPEN&limit=100')
      setReports(Array.isArray(res?.data) ? res.data : [])
    } finally {
      setLoadingReports(false)
    }
  }

  const loadStaff = async (q = '') => {
    setStaffLoading(true)
    setStaffError(null)
    try {
      const queryString = q.trim() ? `?q=${encodeURIComponent(q.trim())}&limit=20` : '?limit=20'
      const res = await api.get<{ data: Staff[] }>(`/api/admin/org/staff${queryString}`)
      setStaff(Array.isArray(res?.data) ? res.data : [])
    } catch (err) {
      setStaffError(err instanceof Error ? err.message : 'Failed to load staff')
    } finally {
      setStaffLoading(false)
    }
  }

  const loadDepartments = async () => {
    const res = await api.get<{ data: Department[] }>('/api/admin/org/departments?limit=100&sort=name')
    setDepartments(Array.isArray(res?.data) ? res.data : [])
  }

  const loadDepartmentStats = async () => {
    const res = await api.get<{ data: DepartmentIdeaStat[] }>('/api/admin/org/departments/stats/ideas')
    setDepartmentStats(Array.isArray(res?.data) ? res.data : [])
  }

  const loadCoordinators = async () => {
    const res = await api.get<{ data: Staff[] }>('/api/admin/org/staff?role=QA_COORDINATOR&status=ACTIVE&limit=200')
    const items = Array.isArray(res?.data) ? res.data : []
    setCoordinators(items)
    setDeptCoordinatorSelection((prev) => {
      const next = { ...prev }
      items.forEach((item) => {
        const departmentId = item.departmentId?.id
        if (departmentId) next[departmentId] = item.id
      })
      return next
    })
  }

  const loadActiveStaffCandidates = async () => {
    const res = await api.get<{ data: Staff[] }>('/api/admin/org/staff?status=ACTIVE&limit=200')
    setActiveStaffCandidates(Array.isArray(res?.data) ? res.data : [])
  }

  const reloadDepartmentManagementData = async () => {
    await Promise.all([loadDepartments(), loadDepartmentStats(), loadCoordinators(), loadActiveStaffCandidates()])
  }

  useEffect(() => {
    void (async () => {
      setError(null)
      const results = await Promise.allSettled([
        loadActiveYear(),
        loadAcademicYears(),
        loadSystemConfig(),
        loadModerationReports(),
        loadStaff(),
        reloadDepartmentManagementData(),
      ])
      const rejected = results.find((result) => result.status === 'rejected')
      if (rejected?.status === 'rejected') {
        const message = rejected.reason instanceof Error
          ? rejected.reason.message
          : 'Some configuration data failed to load'
        setError(message)
      }
    })()
  }, [])

  const onSaveDates = (e: FormEvent) => {
    e.preventDefault()
    if (!activeYear?.id) return
    void (async () => {
      setSavingDates(true)
      setError(null)
      try {
        await api.patch(`/api/governance/academic-years/${activeYear.id}`, {
          closureDate,
          finalClosureDate,
        })
        await loadActiveYear()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update dates')
      } finally {
        setSavingDates(false)
      }
    })()
  }

  const onCreateAcademicYear = (e: FormEvent) => {
    e.preventDefault()
    if (!newAcademicYearName.trim() || !newAcademicYearClosureDate || !newAcademicYearFinalClosureDate) return
    void (async () => {
      setCreatingAcademicYear(true)
      setError(null)
      try {
        await api.post('/api/governance/academic-years', {
          name: newAcademicYearName.trim(),
          startDate: newAcademicYearStartDate || null,
          closureDate: newAcademicYearClosureDate,
          finalClosureDate: newAcademicYearFinalClosureDate,
          isActive: false,
        })
        setNewAcademicYearName('')
        setNewAcademicYearStartDate('')
        setNewAcademicYearClosureDate('')
        setNewAcademicYearFinalClosureDate('')
        await loadAcademicYears()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create academic year')
      } finally {
        setCreatingAcademicYear(false)
      }
    })()
  }

  const onActivateAcademicYear = (academicYearId: string) => {
    void (async () => {
      setError(null)
      try {
        await api.post(`/api/governance/academic-years/${academicYearId}/activate`, {})
        await Promise.all([loadActiveYear(), loadAcademicYears()])
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to activate academic year')
      }
    })()
  }

  const onSaveSystemConfig = (e: FormEvent) => {
    e.preventDefault()
    if (!systemConfig) return
    void (async () => {
      setSavingSystemConfig(true)
      setError(null)
      try {
        const res = await api.patch<{ data: SystemConfig }>('/api/system-config', {
          siteName: systemConfig.siteName,
          allowSelfRegistration: systemConfig.allowSelfRegistration,
          maintenanceMode: systemConfig.maintenanceMode,
          maxUploadFiles: systemConfig.maxUploadFiles,
          maxFileSizeMb: systemConfig.maxFileSizeMb,
          defaultLocale: systemConfig.defaultLocale,
        })
        setSystemConfig(res?.data ?? null)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update system config')
      } finally {
        setSavingSystemConfig(false)
      }
    })()
  }

  const resolveReport = (reportId: string, action: 'DISMISS' | 'DELETE_IDEA' | 'DELETE_COMMENT') => {
    void (async () => {
      setResolvingReportId(reportId)
      setError(null)
      try {
        await api.patch(`/api/moderation/reports/${reportId}/resolve`, { action })
        await loadModerationReports()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to resolve report')
      } finally {
        setResolvingReportId(null)
      }
    })()
  }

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
          isActive: true,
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
    const currentCoordinator = coordinatorByDepartment.get(departmentId) || null

    void (async () => {
      setAssigningDeptId(departmentId)
      setError(null)
      try {
        if (currentCoordinator && currentCoordinator.id !== targetStaffId) {
          await api.patch(`/api/admin/org/staff/${currentCoordinator.id}`, {
            role: 'STAFF',
          })
        }

        if (targetStaffId) {
          await api.patch(`/api/admin/org/staff/${targetStaffId}`, {
            role: 'QA_COORDINATOR',
            departmentId,
            status: 'ACTIVE',
          })
        }

        await Promise.all([loadStaff(query), loadCoordinators(), loadActiveStaffCandidates()])
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to assign QA Coordinator')
      } finally {
        setAssigningDeptId(null)
      }
    })()
  }

  const getCoordinatorCandidates = (departmentId: string) => {
    return activeStaffCandidates.filter((staffItem) => {
      const staffDepartmentId = staffItem.departmentId?.id || null
      return staffDepartmentId === departmentId
    })
  }

  const onCreateStaff = (e: FormEvent) => {
    e.preventDefault()
    if (!createEmail || !createPassword || !createDisplayName) return
    void (async () => {
      setCreatingStaff(true)
      setError(null)
      try {
        await api.post('/api/admin/org/staff', {
          email: createEmail,
          password: createPassword,
          displayName: createDisplayName,
          role: createRole,
          departmentId: createDepartmentId || null,
          status: 'ACTIVE',
        })
        setCreateEmail('')
        setCreatePassword('')
        setCreateDisplayName('')
        setCreateRole('STAFF')
        setCreateDepartmentId('')
        await Promise.all([loadStaff(query), loadCoordinators(), loadActiveStaffCandidates()])
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create account')
      } finally {
        setCreatingStaff(false)
      }
    })()
  }

  const toggleStaffStatus = (user: Staff) => {
    void (async () => {
      setError(null)
      try {
        const nextStatus = user.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE'
        await api.patch(`/api/admin/org/staff/${user.id}/status`, { status: nextStatus })
        await Promise.all([loadStaff(query), loadCoordinators(), loadActiveStaffCandidates()])
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update staff status')
      }
    })()
  }

  const importStaff = () => {
    void (async () => {
      setImporting(true)
      setError(null)
      try {
        const parsed = JSON.parse(importPayload || '[]')
        await api.post('/api/admin/org/staff/import', { items: parsed })
        await Promise.all([loadStaff(query), loadCoordinators(), loadActiveStaffCandidates()])
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to import staff')
      } finally {
        setImporting(false)
      }
    })()
  }

  return (
    <AppShell>
      <main className="mx-auto w-full max-w-6xl px-3 py-4 md:px-8 md:py-6">
        <header className="mb-5">
          <h1 className="text-4xl font-extrabold leading-tight text-[#243056]">System Configuration</h1>
          <p className="mt-1 text-sm text-[#6b7280]">Manage academic years, user roles, and core portal settings.</p>
        </header>

        <div className="mb-4 flex flex-wrap gap-2">
          <button
            type="button"
            className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${activeTab === 'academic' ? 'border-b-2 border-primary text-primary' : 'text-[#5f688a]'}`}
            onClick={() => setActiveTab('academic')}
          >
            Academic Year
          </button>
          <button
            type="button"
            className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${activeTab === 'users' ? 'border-b-2 border-primary text-primary' : 'text-[#5f688a]'}`}
            onClick={() => setActiveTab('users')}
          >
            User Management
          </button>
          <button
            type="button"
            className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${activeTab === 'system' ? 'border-b-2 border-primary text-primary' : 'text-[#5f688a]'}`}
            onClick={() => setActiveTab('system')}
          >
            System Config
          </button>
        </div>

        {error && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}

        {activeTab === 'academic' ? (
        <div className="grid gap-4 lg:grid-cols-[1fr_1.9fr]">
        <section className="rounded-2xl border border-[#e2e5ef] bg-white px-4 py-4 shadow-sm md:px-5 md:py-5">
          <div className="mb-3 flex items-start justify-between">
            <h2 className="text-2xl font-bold leading-tight text-[#2c355f]">Active Year Deadlines</h2>
            <span className="rounded-full bg-[#dff1fb] px-3 py-1 text-xs font-semibold text-[#4a7ca4]">{activeYear?.name || '-'}</span>
          </div>
          <form className="space-y-3" onSubmit={onSaveDates}>
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#8f98b7]">Start Date</label>
            <input type="date" className="h-11 w-full rounded-lg border border-[#d1d5db] bg-[#f6f7ff] px-3 text-sm" value={closureDate} onChange={(e) => setClosureDate(e.target.value)} />
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#8f98b7]">End Date</label>
            <input type="date" className="h-11 w-full rounded-lg border border-[#d1d5db] bg-[#f6f7ff] px-3 text-sm" value={finalClosureDate} onChange={(e) => setFinalClosureDate(e.target.value)} />
            <button disabled={savingDates || !activeYear} className="h-11 w-full rounded-xl bg-primary px-4 text-sm font-semibold text-white disabled:opacity-60">
              {savingDates ? 'Saving...' : 'Update Deadlines'}
            </button>
          </form>
          <div className="mt-4 rounded-xl bg-[#dfe8ff] p-3">
            <p className="text-sm font-semibold text-[#39548f]">Configuration Tip</p>
            <p className="mt-1 text-xs text-[#39548f]">Changes to active year affect global submissions immediately.</p>
          </div>
        </section>

        <div className="space-y-4">
        <section className="rounded-2xl border border-[#d8dbef] bg-[#dde1fb] px-4 py-4 shadow-sm md:px-5 md:py-5">
          <h2 className="text-2xl font-bold text-[#2c355f]">Create New Academic Year</h2>
          <form className="mt-3 grid gap-2 md:grid-cols-3" onSubmit={onCreateAcademicYear}>
            <input className="h-9 rounded-lg border px-3 text-[12px]" placeholder="Name (e.g. 2025-2026)" value={newAcademicYearName} onChange={(e) => setNewAcademicYearName(e.target.value)} />
            <input type="date" className="h-9 rounded-lg border px-3 text-[12px]" value={newAcademicYearStartDate} onChange={(e) => setNewAcademicYearStartDate(e.target.value)} />
            <input type="date" className="h-9 rounded-lg border px-3 text-[12px]" value={newAcademicYearClosureDate} onChange={(e) => setNewAcademicYearClosureDate(e.target.value)} />
            <input type="date" className="h-9 rounded-lg border px-3 text-[12px]" value={newAcademicYearFinalClosureDate} onChange={(e) => setNewAcademicYearFinalClosureDate(e.target.value)} />
            <button disabled={creatingAcademicYear} className="md:col-span-3 h-10 rounded-xl bg-primary px-3 text-sm font-semibold text-white disabled:opacity-60">
              {creatingAcademicYear ? 'Creating...' : 'Create Year'}
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-[#e2e5ef] bg-white px-4 py-4 shadow-sm md:px-5 md:py-5">
          <h2 className="text-xl font-bold text-[#2c355f]">Existing Academic Cycles</h2>
          <div className="mt-3 overflow-x-auto rounded-xl border border-[#e5e7eb]">
            <div className="grid min-w-[720px] grid-cols-[1.3fr,1fr,1fr,0.8fr,0.8fr] bg-[#f9fafb] px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-[#9ca3af]">
              <span>Name</span>
              <span>Start</span>
              <span>Closure / Final</span>
              <span>Status</span>
              <span className="text-right">Action</span>
            </div>
            <div className="divide-y divide-[#f1f5f9] text-sm">
              {academicYears.map((year) => (
                <div key={year.id} className="grid min-w-[720px] grid-cols-[1.3fr,1fr,1fr,0.8fr,0.8fr] items-center px-4 py-3">
                  <span className="font-semibold">{year.name}</span>
                  <span>{year.startDate ? new Date(year.startDate).toLocaleDateString() : '-'}</span>
                  <span>{new Date(year.closureDate).toLocaleDateString()} / {new Date(year.finalClosureDate).toLocaleDateString()}</span>
                  <span className={year.isActive ? 'text-[#16a34a]' : 'text-[#6b7280]'}>{year.isActive ? 'ACTIVE' : 'INACTIVE'}</span>
                  <div className="text-right">
                    <button type="button" className="rounded-lg border bg-[#eef2ff] px-3 py-1.5 text-xs font-semibold text-primary disabled:opacity-60" disabled={Boolean(year.isActive)} onClick={() => onActivateAcademicYear(year.id)}>
                      Activate
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
        </div>
        </div>
        ) : null}

        {activeTab === 'system' ? (
        <section className="mt-6 rounded-2xl border border-[#d8dbef] bg-[#dde1fb] px-4 py-4 shadow-sm md:px-5 md:py-5">
          <h2 className="text-xl font-bold text-[#2c355f]">System Config</h2>
          <form className="mt-3 grid gap-3 md:grid-cols-2" onSubmit={onSaveSystemConfig}>
            <input className="h-10 rounded-lg border border-[#d1d5db] bg-white px-3 text-sm" placeholder="Site name" value={systemConfig?.siteName || ''} onChange={(e) => setSystemConfig((prev) => prev ? { ...prev, siteName: e.target.value } : prev)} />
            <input className="h-10 rounded-lg border border-[#d1d5db] bg-white px-3 text-sm" placeholder="Default locale" value={systemConfig?.defaultLocale || ''} onChange={(e) => setSystemConfig((prev) => prev ? { ...prev, defaultLocale: e.target.value } : prev)} />
            <input type="number" min={1} max={20} className="h-10 rounded-lg border border-[#d1d5db] bg-white px-3 text-sm" placeholder="Max upload files" value={systemConfig?.maxUploadFiles ?? 5} onChange={(e) => setSystemConfig((prev) => prev ? { ...prev, maxUploadFiles: Number(e.target.value) } : prev)} />
            <input type="number" min={1} max={100} className="h-10 rounded-lg border border-[#d1d5db] bg-white px-3 text-sm" placeholder="Max file size MB" value={systemConfig?.maxFileSizeMb ?? 10} onChange={(e) => setSystemConfig((prev) => prev ? { ...prev, maxFileSizeMb: Number(e.target.value) } : prev)} />
            <label className="flex items-center gap-2 text-sm text-[#3f4d7a]">
              <input type="checkbox" checked={Boolean(systemConfig?.allowSelfRegistration)} onChange={(e) => setSystemConfig((prev) => prev ? { ...prev, allowSelfRegistration: e.target.checked } : prev)} />
              Allow self registration
            </label>
            <label className="flex items-center gap-2 text-sm text-[#3f4d7a]">
              <input type="checkbox" checked={Boolean(systemConfig?.maintenanceMode)} onChange={(e) => setSystemConfig((prev) => prev ? { ...prev, maintenanceMode: e.target.checked } : prev)} />
              Maintenance mode
            </label>
            <div className="md:col-span-2">
              <button disabled={savingSystemConfig || !systemConfig} className="h-10 rounded-xl bg-primary px-5 text-sm font-semibold text-white disabled:opacity-60">
                {savingSystemConfig ? 'Saving...' : 'Save System Config'}
              </button>
            </div>
          </form>
        </section>
        ) : null}

        {activeTab === 'system' ? (
        <section className="mt-6 rounded-2xl border border-[#e2e5ef] bg-white px-4 py-4 shadow-sm md:px-5 md:py-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xl font-bold text-[#2c355f]">Audit & Moderation Queue</h2>
            <button type="button" className="rounded-lg border bg-[#eef2ff] px-3 py-1.5 text-xs font-semibold text-primary" onClick={() => void loadModerationReports()}>Refresh</button>
          </div>
          {loadingReports ? <div className="text-sm text-[#6b7280]">Loading reports...</div> : null}
          <div className="space-y-2">
            {reports.length === 0 ? (
              <div className="rounded border bg-[#f9fafb] px-3 py-2 text-sm text-[#6b7280]">No open reports.</div>
            ) : reports.map((report) => {
              const targetAuthor = report.targetType === 'IDEA'
                ? report.ideaId?.authorId
                : report.commentId?.authorId
              return (
                <div key={report.id} className="rounded-xl border bg-[#fafbff] px-3 py-3">
                  <div className="text-xs text-[#6b7280]">
                    {report.targetType} • by {report.reportedBy?.displayName || report.reportedBy?.email || 'Unknown'} • {report.createdAt ? new Date(report.createdAt).toLocaleString() : '-'}
                  </div>
                  <p className="mt-1 text-sm"><span className="font-semibold">Reason:</span> {report.reason}</p>
                  {report.targetType === 'IDEA' ? (
                    <p className="text-sm"><span className="font-semibold">Idea:</span> {report.ideaId?.title || '(deleted)'}</p>
                  ) : (
                    <p className="text-sm"><span className="font-semibold">Comment:</span> {report.commentId?.content || '(deleted)'}</p>
                  )}
                  <p className="text-sm text-[#b45309]">
                    <span className="font-semibold">Real author identity:</span> {targetAuthor?.displayName || '-'} ({targetAuthor?.email || '-'})
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="rounded-lg border px-2 py-1 text-xs"
                      disabled={resolvingReportId === report.id}
                      onClick={() => resolveReport(report.id, 'DISMISS')}
                    >
                      Dismiss
                    </button>
                    {report.targetType === 'IDEA' ? (
                      <button
                        type="button"
                        className="rounded-lg border border-red-300 px-2 py-1 text-xs text-red-700"
                        disabled={resolvingReportId === report.id}
                        onClick={() => resolveReport(report.id, 'DELETE_IDEA')}
                      >
                        Delete idea
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="rounded-lg border border-red-300 px-2 py-1 text-xs text-red-700"
                        disabled={resolvingReportId === report.id}
                        onClick={() => resolveReport(report.id, 'DELETE_COMMENT')}
                      >
                        Delete comment
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </section>
        ) : null}

        {activeTab === 'users' ? (
        <section className="mt-6 rounded-2xl border border-[#e2e5ef] bg-white px-4 py-4 shadow-sm md:px-5 md:py-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold text-[#2c355f]">Department Management</h2>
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
            <div className="grid min-w-[760px] grid-cols-[1.6fr,1fr,1.4fr,1fr] bg-[#f9fafb] px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-[#9ca3af] dark:bg-[#0f172a]">
              <span>Department</span>
              <span>Ideas</span>
              <span>QA Coordinator</span>
              <span className="text-right">Assign</span>
            </div>
            <div className="divide-y divide-[#f1f5f9] text-[13px]">
              {departments.length === 0 ? (
                <div className="px-4 py-3 text-[#6b7280]">No departments found.</div>
              ) : departments.map((department) => {
                const currentCoordinator = coordinatorByDepartment.get(department.id)
                const selectedCoordinator = deptCoordinatorSelection[department.id] ?? currentCoordinator?.id ?? ''
                const ideaCount = statsMap.get(department.id) ?? 0
                const candidateStaff = getCoordinatorCandidates(department.id)
                const isDepartmentInactive = department.isActive === false
                return (
                  <div key={department.id} className="grid min-w-[760px] grid-cols-[1.6fr,1fr,1.4fr,1fr] items-center px-4 py-3">
                    <div>
                      <p className="font-semibold">
                        {department.name} <span className="text-[11px] text-[#6b7280]">({department.code})</span>
                        {isDepartmentInactive ? <span className="ml-2 text-[10px] text-[#b91c1c]">INACTIVE</span> : null}
                      </p>
                      {department.description ? <p className="text-[11px] text-[#6b7280]">{department.description}</p> : null}
                    </div>
                    <span>{ideaCount}</span>
                    <span>{currentCoordinator?.displayName || '-'}</span>
                    <div className="flex items-center justify-end gap-2">
                      <select
                        className="h-10 w-[320px] rounded-lg border border-[#d1d5db] bg-white px-3 text-sm leading-6"
                        value={selectedCoordinator}
                        onChange={(e) => setDeptCoordinatorSelection((prev) => ({ ...prev, [department.id]: e.target.value }))}
                        disabled={isDepartmentInactive}
                      >
                        <option value="">No coordinator</option>
                        {candidateStaff.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.displayName}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        className="rounded border px-2 py-1 text-[11px] text-[#4b5563] disabled:opacity-60"
                        disabled={isDepartmentInactive || assigningDeptId === department.id}
                        onClick={() => {
                          setDeptCoordinatorSelection((prev) => ({ ...prev, [department.id]: '' }))
                          onAssignCoordinator(department.id, '')
                        }}
                      >
                        Unassign
                      </button>
                      <button
                        type="button"
                        className="rounded bg-primary px-2 py-1 text-[11px] font-semibold text-white disabled:opacity-60"
                        disabled={isDepartmentInactive || assigningDeptId === department.id}
                        onClick={() => onAssignCoordinator(department.id)}
                      >
                        {assigningDeptId === department.id ? 'Saving...' : 'Save'}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
        ) : null}

        {activeTab === 'users' ? (
        <section className="mt-6 rounded-2xl border border-[#d8dbef] bg-[#dde1fb] px-4 py-4 shadow-sm md:px-5 md:py-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold text-[#2c355f]">Account Management</h2>
            <div className="flex items-center gap-2">
              <input className="h-10 rounded-lg border border-[#d1d5db] bg-white px-3 text-sm" placeholder="Search users..." value={query} onChange={(e) => setQuery(e.target.value)} />
              <button type="button" className="h-10 rounded-lg border border-[#d1d5db] bg-white px-3 text-sm" onClick={() => void loadStaff(query)}>Search</button>
            </div>
          </div>

          <form className="mb-4 grid gap-2 md:grid-cols-6" onSubmit={onCreateStaff}>
            <input className="h-10 rounded-lg border border-[#d1d5db] bg-white px-3 text-sm" placeholder="Email" value={createEmail} onChange={(e) => setCreateEmail(e.target.value)} />
            <input type="password" className="h-10 rounded-lg border border-[#d1d5db] bg-white px-3 text-sm" placeholder="Password" value={createPassword} onChange={(e) => setCreatePassword(e.target.value)} />
            <input className="h-10 rounded-lg border border-[#d1d5db] bg-white px-3 text-sm" placeholder="Display name" value={createDisplayName} onChange={(e) => setCreateDisplayName(e.target.value)} />
            <select className="h-10 rounded-lg border border-[#d1d5db] bg-white px-3 text-sm" value={createRole} onChange={(e) => setCreateRole(e.target.value as Staff['role'])}>
              <option value="STAFF">STAFF</option>
              <option value="QA_COORDINATOR">QA_COORDINATOR</option>
              <option value="QA_MANAGER">QA_MANAGER</option>
              <option value="ADMIN">ADMIN</option>
            </select>
            <select className="h-10 rounded-lg border border-[#d1d5db] bg-white px-3 text-sm" value={createDepartmentId} onChange={(e) => setCreateDepartmentId(e.target.value)}>
              <option value="">No department</option>
              {departments.map((department) => (
                <option key={department.id} value={department.id}>{department.name}</option>
              ))}
            </select>
            <button disabled={creatingStaff} className="h-10 rounded-xl bg-primary px-3 text-sm font-semibold text-white disabled:opacity-60">
              {creatingStaff ? 'Creating...' : 'Create Account'}
            </button>
          </form>

          <div className="mb-4 rounded-lg border p-3">
            <p className="mb-2 text-xs text-[#6b7280]">Bulk import staff (JSON array)</p>
            <textarea className="min-h-[120px] w-full rounded border px-3 py-2 text-xs" placeholder='[{"email":"a@uni.edu","displayName":"A","role":"STAFF","departmentId":null,"password":"Temp@123456"}]' value={importPayload} onChange={(e) => setImportPayload(e.target.value)} />
            <button type="button" disabled={importing} className="mt-2 h-10 rounded-xl bg-primary px-3 text-sm font-semibold text-white disabled:opacity-60" onClick={importStaff}>
              {importing ? 'Importing...' : 'Import Staff'}
            </button>
          </div>

          {staffError && <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{staffError}</div>}

          <div className="overflow-x-auto rounded-xl border border-[#e5e7eb] dark:border-gray-700">
            <div className="grid min-w-[760px] grid-cols-[2fr,1.2fr,1.6fr,1fr,1fr] bg-[#f9fafb] px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-[#9ca3af] dark:bg-[#0f172a]">
              <span>User</span>
              <span>Role</span>
              <span>Department</span>
              <span>Status</span>
              <span className="text-right">Actions</span>
            </div>
            <div className="divide-y divide-[#f1f5f9] text-[13px]">
              {staffLoading ? (
                <div className="px-4 py-3 text-[#6b7280]">Loading users...</div>
              ) : staff.length === 0 ? (
                <div className="px-4 py-3 text-[#6b7280]">No users found.</div>
              ) : staff.map((user) => (
                <div key={user.id} className="grid min-w-[760px] grid-cols-[2fr,1.2fr,1.6fr,1fr,1fr] items-center px-4 py-3">
                  <div>
                    <p className="font-semibold text-[#111318]">{user.displayName}</p>
                    <p className="text-[11px] text-[#6b7280]">{user.email}</p>
                  </div>
                  <span>{user.role}</span>
                  <span>{user.departmentId?.name || '-'}</span>
                  <span className={user.status === 'ACTIVE' ? 'text-[#16a34a]' : 'text-[#9ca3af]'}>{user.status}</span>
                  <div className="text-right">
                    <button type="button" className="text-[12px] text-primary" onClick={() => toggleStaffStatus(user)}>
                      {user.status === 'ACTIVE' ? 'Disable' : 'Enable'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
        ) : null}
      </main>
    </AppShell>
  )
}

export default AdminConfig
