import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import api from '../services/api.js'
import DashboardShell from '../components/layout/DashboardShell.jsx'
import GlassCard from '../components/GlassCard.jsx'
import NeonButton from '../components/NeonButton.jsx'
import Loader from '../components/Loader.jsx'

export default function Admin() {
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [experiences, setExperiences] = useState([])
  const [log, setLog] = useState([])
  const [loading, setLoading] = useState(true)

  async function loadAll() {
    const [s, u, e, l] = await Promise.all([
      api.get('/api/admin/stats'),
      api.get('/api/admin/users'),
      api.get('/api/admin/experiences'),
      api.get('/api/admin/ai/log'),
    ])
    setStats(s.data.stats)
    setUsers(u.data.users)
    setExperiences(e.data.experiences)
    setLog(l.data.log || [])
  }

  useEffect(() => {
    loadAll()
      .catch(() => toast.error('Admin data blocked'))
      .finally(() => setLoading(false))
  }, [])

  async function removeUser(id) {
    if (!confirm('Delete user?')) return
    await api.delete(`/api/admin/users/${id}`)
    toast.success('User removed')
    loadAll()
  }

  async function removeExp(id) {
    if (!confirm('Delete experience?')) return
    await api.delete(`/api/admin/experiences/${id}`)
    toast.success('Story removed')
    loadAll()
  }

  async function flagExp(id) {
    await api.patch(`/api/admin/experiences/${id}/flag`)
    toast.success('Flag toggled')
    loadAll()
  }

  return (
    <DashboardShell>
      {loading || !stats ? (
        <Loader label="Elevating telemetry" />
      ) : (
        <div className="space-y-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-amber-200/80">Admin panel</p>
            <h1 className="font-display text-3xl text-white">Governance · analytics</h1>
          </div>

          <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
            {Object.entries(stats).map(([k, v]) => (
              <GlassCard key={k} className="p-4">
                <p className="text-[10px] uppercase tracking-[0.25em] text-slate-500">{k}</p>
                <p className="mt-2 text-2xl font-semibold text-white">{v}</p>
              </GlassCard>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <GlassCard className="p-6">
              <h2 className="font-display text-lg text-white">Users</h2>
              <div className="mt-4 max-h-80 space-y-2 overflow-y-auto text-sm">
                {users.map((u) => (
                  <div
                    key={u._id}
                    className="flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-slate-950/50 px-3 py-2"
                  >
                    <div>
                      <p className="font-medium text-slate-100">{u.name}</p>
                      <p className="text-xs text-slate-500">
                        {u.email} · {u.role}
                      </p>
                    </div>
                    {u.role !== 'admin' && (
                      <NeonButton type="button" variant="danger" className="px-3 py-1.5 text-xs" onClick={() => removeUser(u._id)}>
                        Delete
                      </NeonButton>
                    )}
                  </div>
                ))}
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <h2 className="font-display text-lg text-white">Interview stories</h2>
              <div className="mt-4 max-h-80 space-y-2 overflow-y-auto text-sm">
                {experiences.map((ex) => (
                  <div key={ex._id} className="rounded-2xl border border-white/10 bg-slate-950/50 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-medium text-slate-100">{ex.company}</p>
                      {ex.flagged && <span className="text-[10px] text-rose-300">flagged</span>}
                    </div>
                    <p className="text-xs text-slate-500">{ex.user?.email}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <NeonButton type="button" variant="ghost" className="px-3 py-1 text-xs" onClick={() => flagExp(ex._id)}>
                        Flag
                      </NeonButton>
                      <NeonButton type="button" variant="danger" className="px-3 py-1 text-xs" onClick={() => removeExp(ex._id)}>
                        Remove
                      </NeonButton>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>

          <GlassCard className="p-6">
            <h2 className="font-display text-lg text-white">AI usage log (sample)</h2>
            <pre className="mt-4 max-h-48 overflow-auto rounded-2xl border border-white/10 bg-black/50 p-3 text-[11px] text-cyan-100/90">
              {JSON.stringify(log.slice(0, 12), null, 2)}
            </pre>
          </GlassCard>
        </div>
      )}
    </DashboardShell>
  )
}
