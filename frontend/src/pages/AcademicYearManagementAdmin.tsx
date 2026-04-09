import { type FormEvent, useEffect, useMemo, useState } from 'react'
import { api } from '../services/api'
import AppShell from '../components/AppShell'
import AlertModal from '../components/AlertModal'

type AcademicYear = {
  id: string
  name: string
  startDate?: string | null
  closureDate: string
  finalClosureDate: string
  isActive?: boolean
}

function parseDateInput(value: string): Date | null {
  if (!value) return null
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return null
  return parsed
}

function getAcademicYearWindowError(params: {
  startDate?: string
  closureDate: string
  finalClosureDate: string
}): string | null {
  const closure = parseDateInput(params.closureDate)
  const finalClosure = parseDateInput(params.finalClosureDate)
  const start = params.startDate ? parseDateInput(params.startDate) : null

  if (!closure || !finalClosure) {
    return 'Closure Date and Final Closure Date are required.'
  }

  if (closure.getTime() >= finalClosure.getTime()) {
    return 'Closure Date must be earlier than Final Closure Date.'
  }

  if (start && start.getTime() > closure.getTime()) {
    return 'Start Date must be earlier than or equal to Closure Date.'
  }

  return null
}

export default function AcademicYearManagementAdmin() {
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
  const [error, setError] = useState<string | null>(null)
  const [modalState, setModalState] = useState<{ title: string; message: string } | null>(null)

  const activeDateWindowError = useMemo(
    () => getAcademicYearWindowError({ closureDate, finalClosureDate }),
    [closureDate, finalClosureDate],
  )
  const createYearDateWindowError = useMemo(
    () =>
      getAcademicYearWindowError({
        startDate: newAcademicYearStartDate || undefined,
        closureDate: newAcademicYearClosureDate,
        finalClosureDate: newAcademicYearFinalClosureDate,
      }),
    [newAcademicYearStartDate, newAcademicYearClosureDate, newAcademicYearFinalClosureDate],
  )
  const showActiveDateWindowError = Boolean(activeYear) && Boolean(activeDateWindowError)
  const showCreateYearDateWindowError = Boolean(
    (newAcademicYearStartDate || newAcademicYearClosureDate || newAcademicYearFinalClosureDate) &&
      createYearDateWindowError,
  )

  const openWarningModal = (title: string, message: string) => {
    setModalState({ title, message })
  }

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

  useEffect(() => {
    void (async () => {
      setError(null)
      const results = await Promise.allSettled([loadActiveYear(), loadAcademicYears()])
      const rejected = results.find((result) => result.status === 'rejected')
      if (rejected?.status === 'rejected') {
        const message = rejected.reason instanceof Error
          ? rejected.reason.message
          : 'Some academic year data failed to load'
        setError(message)
      }
    })()
  }, [])

  const onSaveDates = (e: FormEvent) => {
    e.preventDefault()
    if (!activeYear?.id) return
    if (activeDateWindowError) {
      openWarningModal('Invalid date window', activeDateWindowError)
      return
    }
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
    if (createYearDateWindowError) {
      openWarningModal('Cannot create academic year', createYearDateWindowError)
      return
    }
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

  return (
    <AppShell>
      <AlertModal
        isOpen={Boolean(modalState)}
        title={modalState?.title || ''}
        message={modalState?.message || ''}
        onClose={() => setModalState(null)}
      />
      <main className="mx-auto w-full max-w-6xl px-3 py-4 md:px-8 md:py-6">
        <header className="mb-5">
          <h1 className="text-4xl font-extrabold leading-tight text-[#243056]">Academic Year Management</h1>
          <p className="mt-1 text-sm text-[#6b7280]">Manage active deadlines and academic year cycles.</p>
        </header>

        {error && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}

        <div className="grid gap-4 lg:grid-cols-[1fr_1.9fr]">
          <section className="rounded-2xl border border-[#e2e5ef] bg-white px-4 py-4 shadow-sm md:px-5 md:py-5">
            <div className="mb-3 flex items-start justify-between">
              <h2 className="text-2xl font-bold leading-tight text-[#2c355f]">Active Year Deadlines</h2>
              <span className="rounded-full bg-[#dff1fb] px-3 py-1 text-xs font-semibold text-[#4a7ca4]">{activeYear?.name || '-'}</span>
            </div>
            <form className="space-y-3" onSubmit={onSaveDates}>
              <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#8f98b7]">Idea Closure Date</label>
              <input type="date" className="h-11 w-full rounded-lg border border-[#d1d5db] bg-[#f6f7ff] px-3 text-sm" value={closureDate} onChange={(e) => setClosureDate(e.target.value)} />
              <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#8f98b7]">Final Closure Date (Comments)</label>
              <input type="date" className="h-11 w-full rounded-lg border border-[#d1d5db] bg-[#f6f7ff] px-3 text-sm" value={finalClosureDate} onChange={(e) => setFinalClosureDate(e.target.value)} />
              {showActiveDateWindowError ? (
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
                  {activeDateWindowError}
                </div>
              ) : null}
              <button disabled={savingDates || !activeYear || showActiveDateWindowError} className="h-11 w-full rounded-xl bg-primary px-4 text-sm font-semibold text-white disabled:opacity-60">
                {savingDates ? 'Saving...' : 'Update Deadlines'}
              </button>
            </form>
          </section>

          <div className="space-y-4">
            <section className="rounded-2xl border border-[#d8dbef] bg-[#dde1fb] px-4 py-4 shadow-sm md:px-5 md:py-5">
              <h2 className="text-2xl font-bold text-[#2c355f]">Create New Academic Year</h2>
              <form className="mt-3 grid gap-3 md:grid-cols-2" onSubmit={onCreateAcademicYear}>
                <div className="space-y-1">
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#8f98b7]">Academic Year Name</label>
                  <input className="h-9 w-full rounded-lg border px-3 text-[12px]" placeholder="e.g. 2025-2026" value={newAcademicYearName} onChange={(e) => setNewAcademicYearName(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#8f98b7]">Start Date</label>
                  <input type="date" className="h-9 w-full rounded-lg border px-3 text-[12px]" value={newAcademicYearStartDate} onChange={(e) => setNewAcademicYearStartDate(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#8f98b7]">Idea Closure Date</label>
                  <input type="date" className="h-9 w-full rounded-lg border px-3 text-[12px]" value={newAcademicYearClosureDate} onChange={(e) => setNewAcademicYearClosureDate(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#8f98b7]">Final Closure Date (Comments)</label>
                  <input type="date" className="h-9 w-full rounded-lg border px-3 text-[12px]" value={newAcademicYearFinalClosureDate} onChange={(e) => setNewAcademicYearFinalClosureDate(e.target.value)} />
                </div>
                {showCreateYearDateWindowError ? (
                  <div className="md:col-span-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
                    {createYearDateWindowError}
                  </div>
                ) : null}
                <button disabled={creatingAcademicYear || showCreateYearDateWindowError} className="md:col-span-2 h-10 rounded-xl bg-primary px-3 text-sm font-semibold text-white disabled:opacity-60">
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
      </main>
    </AppShell>
  )
}
