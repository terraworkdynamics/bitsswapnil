import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import api from '../services/api.js'
import DashboardShell from '../components/layout/DashboardShell.jsx'
import GlassCard from '../components/GlassCard.jsx'
import NeonButton from '../components/NeonButton.jsx'

export default function Experiences() {
  const [list, setList] = useState([])
  const [form, setForm] = useState({
    company: '',
    role: '',
    difficulty: 'Medium',
    rounds: '',
    tips: '',
    story: '',
  })

  async function reload() {
    const { data } = await api.get('/api/experiences')
    setList(data.experiences || [])
  }

  useEffect(() => {
    reload().catch(() => {})
  }, [])

  async function onSubmit(e) {
    e.preventDefault()
    const rounds = form.rounds.split(',').map((s) => s.trim()).filter(Boolean)
    await api.post('/api/experiences', {
      company: form.company,
      role: form.role,
      difficulty: form.difficulty,
      rounds,
      tips: form.tips,
      story: form.story,
    })
    toast.success('Story queued for cohort')
    setForm({ company: '', role: '', difficulty: 'Medium', rounds: '', tips: '', story: '' })
    reload()
  }

  return (
    <DashboardShell>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        <GlassCard className="space-y-6 p-8">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-violet-300/85">
              Interview Stories
            </p>
            <h1 className="font-display text-3xl text-white">Community signal</h1>
          </div>
          <form className="space-y-4 text-sm" onSubmit={onSubmit}>
            {[
              ['company', 'Company'],
              ['role', 'Role / Level'],
              ['rounds', 'Rounds CSV (OA, Technical, HR)'],
            ].map(([key, lab]) => (
              <label key={key} className="space-y-1 text-slate-200">
                <span className="text-[10px] uppercase tracking-[0.2em] text-slate-500">{lab}</span>
                <input
                  required={key === 'company'}
                  className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-2 text-white"
                  value={form[key]}
                  onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                />
              </label>
            ))}
            <label className="space-y-1 text-slate-200">
              <span className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Difficulty</span>
              <select
                className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-2 text-white"
                value={form.difficulty}
                onChange={(e) => setForm((f) => ({ ...f, difficulty: e.target.value }))}
              >
                {['Easy', 'Medium', 'Hard'].map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1 text-slate-200">
              <span className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Tips for others</span>
              <textarea
                className="min-h-[80px] w-full rounded-2xl border border-white/10 bg-slate-950/60 p-3 text-white"
                value={form.tips}
                onChange={(e) => setForm((f) => ({ ...f, tips: e.target.value }))}
              />
            </label>
            <label className="space-y-1 text-slate-200">
              <span className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Chronicle</span>
              <textarea
                className="min-h-[120px] w-full rounded-2xl border border-white/10 bg-slate-950/60 p-3 text-white"
                value={form.story}
                onChange={(e) => setForm((f) => ({ ...f, story: e.target.value }))}
              />
            </label>
            <NeonButton type="submit" className="w-full">
              Beam experience
            </NeonButton>
          </form>
        </GlassCard>

        <div className="space-y-5">
          {list.map((x) => (
            <motion.article
              key={x._id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <GlassCard tilt className="space-y-3 p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-display text-xl text-white">{x.company}</div>
                  <span className="rounded-full bg-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-cyan-200">
                    {x.difficulty}
                  </span>
                </div>
                <p className="text-xs text-slate-400">{x.role}</p>
                <div className="flex flex-wrap gap-2">
                  {(x.rounds || []).map((r) => (
                    <span key={r} className="rounded-full border border-white/10 bg-slate-950/50 px-2 py-0.5 text-[11px] text-slate-200">
                      {r}
                    </span>
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-slate-200">{x.story}</p>
                <p className="rounded-2xl border border-fuchsia-500/20 bg-fuchsia-500/5 p-3 text-xs text-fuchsia-100">
                  Tips · {x.tips || '—'}
                </p>
                <p className="text-[10px] uppercase tracking-[0.25em] text-slate-500">
                  {x.user?.name || 'Member'} · {new Date(x.createdAt).toLocaleDateString()}
                </p>
              </GlassCard>
            </motion.article>
          ))}
          {list.length === 0 && (
            <GlassCard className="p-8 text-sm text-slate-400">No stories yet — seed script or add one.</GlassCard>
          )}
        </div>
      </div>
    </DashboardShell>
  )
}
