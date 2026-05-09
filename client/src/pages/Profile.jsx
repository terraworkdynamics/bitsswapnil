import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import api from '../services/api.js'
import DashboardShell from '../components/layout/DashboardShell.jsx'
import GlassCard from '../components/GlassCard.jsx'
import NeonButton from '../components/NeonButton.jsx'

export default function Profile() {
  const [form, setForm] = useState({ name: '', skills: '', weakAreas: '', resumeUrl: '' })
  const [dash, setDash] = useState(null)

  useEffect(() => {
    async function load() {
      const [me, summary] = await Promise.all([
        api.get('/api/auth/me'),
        api.get('/api/progress/dashboard'),
      ])
      const u = me.data.user
      setForm({
        name: u.name || '',
        skills: (u.skills || []).join(', '),
        weakAreas: (u.weakAreas || []).join(', '),
        resumeUrl: u.resumeUrl || '',
      })
      setDash(summary.data.summary)
    }
    load().catch(() => {})
  }, [])

  async function save(e) {
    e.preventDefault()
    await api.patch('/api/users/profile', {
      name: form.name.trim(),
      skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean),
      weakAreas: form.weakAreas.split(',').map((s) => s.trim()).filter(Boolean),
      resumeUrl: form.resumeUrl.trim(),
    })
    toast.success('Profile crystallized')
  }

  const skillChips =
    dash?.progress?.map((p) => ({ label: `${p.topic} · ${p.progressPercent}%`, key: p._id || p.topic })) || []

  return (
    <DashboardShell>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <GlassCard className="space-y-6 p-8">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-cyan-300/85">Student profile</p>
            <h1 className="font-display text-3xl text-white">Signal & stories</h1>
          </div>
          <form className="space-y-4 text-sm" onSubmit={save}>
            <label className="space-y-1 text-slate-200">
              <span className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Name</span>
              <input
                className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-2 text-white"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
            </label>
            <label className="space-y-1 text-slate-200">
              <span className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Skills (CSV)</span>
              <textarea
                className="min-h-[72px] w-full rounded-2xl border border-white/10 bg-slate-950/60 p-3 text-white"
                value={form.skills}
                onChange={(e) => setForm((f) => ({ ...f, skills: e.target.value }))}
              />
            </label>
            <label className="space-y-1 text-slate-200">
              <span className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Weak areas (CSV)</span>
              <textarea
                className="min-h-[72px] w-full rounded-2xl border border-white/10 bg-slate-950/60 p-3 text-white"
                value={form.weakAreas}
                onChange={(e) => setForm((f) => ({ ...f, weakAreas: e.target.value }))}
              />
            </label>
            <label className="space-y-1 text-slate-200">
              <span className="text-[10px] uppercase tracking-[0.2em] text-slate-500">
                Resume upload URL (CDN / Drive link placeholder)
              </span>
              <input
                className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-2 text-white"
                placeholder="https://..."
                value={form.resumeUrl}
                onChange={(e) => setForm((f) => ({ ...f, resumeUrl: e.target.value }))}
              />
            </label>
            <NeonButton type="submit" className="w-full">
              Sync profile fields
            </NeonButton>
          </form>
        </GlassCard>

        <GlassCard className="space-y-6 p-8">
          <h2 className="font-display text-xl text-white">Snapshot</h2>
          <div className="grid gap-3">
            <Stat label="Mocks completed" value={dash?.completedMocks ?? 0} />
            <Stat label="Aptitude clears" value={dash?.completedAptitude ?? 0} />
            <Stat label="Avg mock score" value={dash?.averageMockScore ?? '—'} />
            <Stat label="Avg aptitude" value={dash?.averageAptitudeScore != null ? `${dash.averageAptitudeScore}%` : '—'} />
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-slate-500">Topic overlays</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {skillChips.length === 0 && <span className="text-xs text-slate-400">No progress arcs yet.</span>}
              {skillChips.map((c) => (
                <motion.span
                  layout
                  key={c.key}
                  className="rounded-full border border-cyan-500/35 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-50"
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                >
                  {c.label}
                </motion.span>
              ))}
            </div>
          </div>
        </GlassCard>
      </div>
    </DashboardShell>
  )
}

function Stat({ label, value }) {
  return (
    <div className="flex justify-between rounded-2xl border border-white/10 bg-slate-950/50 px-3 py-2 text-sm">
      <span className="text-slate-400">{label}</span>
      <span className="font-semibold text-white">{value}</span>
    </div>
  )
}
