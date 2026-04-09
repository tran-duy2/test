import { type FormEvent, useEffect, useState } from 'react'
import { api } from '../services/api'
import AppShell from '../components/AppShell'

type SystemConfig = {
  id: string
  siteName: string
  maintenanceMode: boolean
  maxUploadFiles: number
  maxFileSizeMb: number
  defaultLocale: string
}

const AdminConfig = () => {
  const [systemConfig, setSystemConfig] = useState<SystemConfig | null>(null)
  const [savingSystemConfig, setSavingSystemConfig] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadSystemConfig = async () => {
    const res = await api.get<{ data: SystemConfig }>('/api/system-config')
    setSystemConfig(res?.data ?? null)
  }

  useEffect(() => {
    void (async () => {
      setError(null)
      try {
        await loadSystemConfig()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'System configuration failed to load')
      }
    })()
  }, [])

  const onSaveSystemConfig = (e: FormEvent) => {
    e.preventDefault()
    if (!systemConfig) return
    void (async () => {
      setSavingSystemConfig(true)
      setError(null)
      try {
        const res = await api.patch<{ data: SystemConfig }>('/api/system-config', {
          siteName: systemConfig.siteName,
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

  return (
    <AppShell>
      <main className="mx-auto w-full max-w-6xl px-3 py-4 md:px-8 md:py-6">
        <header className="mb-5">
          <h1 className="text-4xl font-extrabold leading-tight text-[#243056]">System Configuration</h1>
          <p className="mt-1 text-sm text-[#6b7280]">Manage core portal settings.</p>
        </header>

        {error && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}

        <section className="rounded-2xl border border-[#d8dbef] bg-[#dde1fb] px-4 py-4 shadow-sm md:px-5 md:py-5">
          <h2 className="text-xl font-bold text-[#2c355f]">System Config</h2>
          <form className="mt-3 grid gap-3 md:grid-cols-2" onSubmit={onSaveSystemConfig}>
            <div className="space-y-1">
              <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#8f98b7]">Site Name</label>
              <input
                className="h-10 w-full rounded-lg border border-[#d1d5db] bg-white px-3 text-sm"
                value={systemConfig?.siteName || ''}
                onChange={(e) => setSystemConfig((prev) => prev ? { ...prev, siteName: e.target.value } : prev)}
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#8f98b7]">Default Locale</label>
              <input
                className="h-10 w-full rounded-lg border border-[#d1d5db] bg-white px-3 text-sm"
                value={systemConfig?.defaultLocale || ''}
                onChange={(e) => setSystemConfig((prev) => prev ? { ...prev, defaultLocale: e.target.value } : prev)}
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#8f98b7]">Max Upload Files</label>
              <input
                type="number"
                min={1}
                max={20}
                className="h-10 w-full rounded-lg border border-[#d1d5db] bg-white px-3 text-sm"
                value={systemConfig?.maxUploadFiles ?? 5}
                onChange={(e) => setSystemConfig((prev) => prev ? { ...prev, maxUploadFiles: Number(e.target.value) } : prev)}
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#8f98b7]">Max File Size (MB)</label>
              <input
                type="number"
                min={1}
                max={100}
                className="h-10 w-full rounded-lg border border-[#d1d5db] bg-white px-3 text-sm"
                value={systemConfig?.maxFileSizeMb ?? 10}
                onChange={(e) => setSystemConfig((prev) => prev ? { ...prev, maxFileSizeMb: Number(e.target.value) } : prev)}
              />
            </div>
            <div className="md:col-span-2 space-y-1">
              <label className="block text-[11px] font-semibold uppercase tracking-wide text-[#8f98b7]">Maintenance Mode</label>
              <label className="flex items-center gap-2 text-sm text-[#3f4d7a]">
                <input type="checkbox" checked={Boolean(systemConfig?.maintenanceMode)} onChange={(e) => setSystemConfig((prev) => prev ? { ...prev, maintenanceMode: e.target.checked } : prev)} />
                Enable maintenance mode
              </label>
            </div>
            <div className="md:col-span-2">
              <button disabled={savingSystemConfig || !systemConfig} className="h-10 rounded-xl bg-primary px-5 text-sm font-semibold text-white disabled:opacity-60">
                {savingSystemConfig ? 'Saving...' : 'Save System Config'}
              </button>
            </div>
          </form>
        </section>
      </main>
    </AppShell>
  )
}

export default AdminConfig
