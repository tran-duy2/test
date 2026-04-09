import { type FormEvent, useEffect, useMemo, useState } from 'react'
import AppShell from '../components/AppShell'
import { api } from '../services/api'

type Department = {
  id: string
  name: string
  isActive?: boolean
  adminEnabled?: boolean
  systemDisabledReason?: 'NONE' | 'NO_COORDINATOR'
}

type StaffRole = 'QA_MANAGER' | 'QA_COORDINATOR' | 'STAFF'

export default function AdminCreateAccount() {
  const [departments, setDepartments] = useState<Department[]>([])
  const [createEmail, setCreateEmail] = useState('')
  const [createPassword, setCreatePassword] = useState('')
  const [createDisplayName, setCreateDisplayName] = useState('')
  const [createRole, setCreateRole] = useState<StaffRole>('STAFF')
  const [createDepartmentId, setCreateDepartmentId] = useState('')
  const [creatingStaff, setCreatingStaff] = useState(false)
  const [importPayload, setImportPayload] = useState('')
  const [importing, setImporting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const isCoordinatorPoolMode = createRole === 'QA_COORDINATOR'
  const selectableDepartments = useMemo(
    () => departments.filter((department) => department.isActive !== false),
    [departments]
  )

  const loadDepartments = async () => {
    const res = await api.get<{ data: Department[] }>('/api/admin/org/departments?limit=100&sort=name')
    setDepartments(Array.isArray(res?.data) ? res.data : [])
  }

  useEffect(() => {
    void (async () => {
      try {
        await loadDepartments()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load departments')
      }
    })()
  }, [])

  useEffect(() => {
    if (isCoordinatorPoolMode) {
      setCreateDepartmentId('')
    }
  }, [isCoordinatorPoolMode])

  useEffect(() => {
    if (!createDepartmentId) return
    const exists = selectableDepartments.some((department) => department.id === createDepartmentId)
    if (!exists) {
      setCreateDepartmentId('')
    }
  }, [createDepartmentId, selectableDepartments])

  const onCreateStaff = (e: FormEvent) => {
    e.preventDefault()
    if (!createEmail || !createPassword || !createDisplayName) return

    void (async () => {
      setCreatingStaff(true)
      setError(null)
      setSuccessMessage(null)
      try {
        await api.post('/api/admin/org/staff', {
          email: createEmail,
          password: createPassword,
          displayName: createDisplayName,
          role: createRole,
          departmentId: isCoordinatorPoolMode ? null : (createDepartmentId || null),
          status: 'ACTIVE',
        })
        setCreateEmail('')
        setCreatePassword('')
        setCreateDisplayName('')
        setCreateRole('STAFF')
        setCreateDepartmentId('')
        setSuccessMessage('Account created successfully.')
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create account')
      } finally {
        setCreatingStaff(false)
      }
    })()
  }

  const importStaff = () => {
    void (async () => {
      setImporting(true)
      setError(null)
      setSuccessMessage(null)
      try {
        const parsed = JSON.parse(importPayload || '[]')
        await api.post('/api/admin/org/staff/import', { items: parsed })
        setImportPayload('')
        setSuccessMessage('Staff import completed successfully.')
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
          <h1 className="text-4xl font-extrabold leading-tight text-[#243056]">Create Account</h1>
          <p className="mt-1 text-sm text-[#6b7280]">Create a single account or bulk-import accounts into the system.</p>
        </header>

        {error ? <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div> : null}
        {successMessage ? <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">{successMessage}</div> : null}

        <section className="mb-4 rounded-2xl border border-[#d8dbef] bg-[#dde1fb] px-4 py-4 shadow-sm md:px-5 md:py-5">
          <h2 className="mb-3 text-xl font-bold text-[#2c355f]">Create Single Account</h2>
          <form className="grid gap-2 md:grid-cols-6" onSubmit={onCreateStaff}>
            <input className="h-10 rounded-lg border border-[#d1d5db] bg-white px-3 text-sm" placeholder="Email" value={createEmail} onChange={(e) => setCreateEmail(e.target.value)} />
            <input type="password" className="h-10 rounded-lg border border-[#d1d5db] bg-white px-3 text-sm" placeholder="Password" value={createPassword} onChange={(e) => setCreatePassword(e.target.value)} />
            <input className="h-10 rounded-lg border border-[#d1d5db] bg-white px-3 text-sm" placeholder="Display name" value={createDisplayName} onChange={(e) => setCreateDisplayName(e.target.value)} />
            <select className="h-10 rounded-lg border border-[#d1d5db] bg-white px-3 text-sm" value={createRole} onChange={(e) => setCreateRole(e.target.value as StaffRole)}>
              <option value="STAFF">STAFF</option>
              <option value="QA_COORDINATOR">QA_COORDINATOR</option>
              <option value="QA_MANAGER">QA_MANAGER</option>
            </select>
            <select
              className="h-10 rounded-lg border border-[#d1d5db] bg-white px-3 text-sm disabled:opacity-70"
              value={createDepartmentId}
              onChange={(e) => setCreateDepartmentId(e.target.value)}
              disabled={isCoordinatorPoolMode}
            >
              <option value="">{isCoordinatorPoolMode ? 'Coordinator pool (unassigned)' : 'No department'}</option>
              {selectableDepartments.map((department) => (
                <option key={department.id} value={department.id}>
                  {department.name}
                  {department.isActive === false ? ' (Inactive)' : ''}
                </option>
              ))}
            </select>
            <button disabled={creatingStaff} className="h-10 rounded-xl bg-primary px-3 text-sm font-semibold text-white disabled:opacity-60">
              {creatingStaff ? 'Creating...' : 'Create Account'}
            </button>
          </form>
          {isCoordinatorPoolMode ? (
            <p className="mt-3 text-sm text-[#475569]">
              New QA Coordinator accounts are created in the coordinator pool (not assigned to any department yet).
            </p>
          ) : null}
        </section>

        <section className="rounded-2xl border border-[#d8dbef] bg-white px-4 py-4 shadow-sm md:px-5 md:py-5">
          <h2 className="mb-2 text-xl font-bold text-[#2c355f]">Bulk Import Staff</h2>
          <p className="mb-3 text-xs text-[#6b7280]">JSON array input</p>
          <textarea className="min-h-[160px] w-full rounded border px-3 py-2 text-xs" placeholder='[{"email":"a@uni.edu","displayName":"A","role":"STAFF","departmentCode":"IT","password":"Temp@123456"}]' value={importPayload} onChange={(e) => setImportPayload(e.target.value)} />
          <button type="button" disabled={importing} className="mt-3 h-10 rounded-xl bg-primary px-3 text-sm font-semibold text-white disabled:opacity-60" onClick={importStaff}>
            {importing ? 'Importing...' : 'Import Staff'}
          </button>
        </section>
      </main>
    </AppShell>
  )
}
