import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import api from '../services/api.js'
import DashboardShell from '../components/layout/DashboardShell.jsx'
import GlassCard from '../components/GlassCard.jsx'
import NeonButton from '../components/NeonButton.jsx'
import Loader from '../components/Loader.jsx'

const TOPICS_DEFAULT = ['DSA', 'Behavioural rounds', 'System design', 'Aptitude stamina', 'Resume narrative']

export default function Progress() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [topic, setTopic] = useState('DSA')
  const [pct, setPct] = useState('60')

  useEffect(() => {
    api
      .get('/api/progress')
      .then((r) => setRows(r.data.progress || []))
      .finally(() => setLoading(false))
  }, [])

  async function addOrUpdate(e) {
    e.preventDefault()
    if (!topic.trim()) return toast.error('Topic required')
    await api.post('/api/progress', { topic: topic.trim(), progressPercent: Number(pct) || 0 })
    toast.success('Progress arc updated')
    setTopic('')
    const { data } = await api.get('/api/progress')
    setRows(data.progress || [])
  }

  return (
    <DashboardShell>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <GlassCard className="space-y-6 p-8">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-cyan-300/80">
              Progress Tracking
            </p>
            <h1 className="font-display text-3xl text-white">Momentum atlas</h1>
          </div>

          <form className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_100px_auto]" onSubmit={addOrUpdate}>
            <div className="space-y-1">
              <label className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Topic</label>
              <input
                list="topic-picks"
                className="w-full rounded-2xl border border-white/10 bg-slate-950/65 px-3 py-3 text-sm text-white"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., System Design"
              />
              <datalist id="topic-picks">
                {TOPICS_DEFAULT.map((t) => (
                  <option key={t} value={t} />
                ))}
              </datalist>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase tracking-[0.2em] text-slate-500">%</label>
              <input
                type="number"
                min={0}
                max={100}
                className="w-full rounded-2xl border border-white/10 bg-slate-950/65 px-3 py-3 text-sm text-white"
                value={pct}
                onChange={(e) => setPct(e.target.value)}
              />
            </div>
            <div className="flex items-end">
              <NeonButton type="submit" className="w-full">
                Upsert arc
              </NeonButton>
            </div>
          </form>
        </GlassCard>

        <GlassCard className="p-6 pt-10">
          {loading ? (
            <Loader label="Painting arcs" />
          ) : rows.length === 0 ? (
            <p className="text-sm text-slate-400">No arcs yet · seed Demo Student or upsert manually.</p>
          ) : (
            <div className="space-y-5">
              {rows.map((p) => (
                <motion.div
                  layout
                  key={p.topic}
                  className="space-y-2"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <div className="flex justify-between text-xs font-medium text-slate-200">
                    <span>{p.topic}</span>
                    <span>{p.progressPercent}%</span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-white/10">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-fuchsia-500"
                      initial={{ width: 0 }}
                      animate={{ width: `${p.progressPercent}%` }}
                      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] uppercase tracking-[0.2em] text-slate-500">
                    <span>Streak {p.streak}d</span>
                    <span>Updated · {new Date(p.updatedAt).toLocaleDateString()}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>
    </DashboardShell>
  )
}
