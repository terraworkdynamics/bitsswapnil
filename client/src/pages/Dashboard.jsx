import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  RadialBarChart,
  RadialBar,
  PolarAngleAxis,
} from 'recharts'
import api from '../services/api.js'
import DashboardShell from '../components/layout/DashboardShell.jsx'
import GlassCard from '../components/GlassCard.jsx'
import NeonButton from '../components/NeonButton.jsx'
import Loader from '../components/Loader.jsx'
import AnimatedCounter from '../components/AnimatedCounter.jsx'

export default function Dashboard() {
  const [summary, setSummary] = useState(null)
  const [insights, setInsights] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [dash, ai] = await Promise.all([
          api.get('/api/progress/dashboard'),
          api.get('/api/ai/insights'),
        ])
        setSummary(dash.data.summary)
        setInsights(ai.data)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading || !summary) {
    return (
      <DashboardShell>
        <Loader label="Hydrating cockpit" />
      </DashboardShell>
    )
  }

  const spark = [...summary.scores]
    .slice(0, 8)
    .reverse()
    .map((s, idx) => ({
      name: `S${idx + 1}`,
      v: s.value,
    }))
  const radial =
    summary.progress.slice(0, 4).map((p, i) => ({
      name: p.topic.slice(0, 6),
      value: Math.max(18, Math.min(p.progressPercent, 100)),
      fill: ['#22d3ee', '#a855f7', '#38bdf8', '#e879f9'][i % 4],
      topic: p.topic,
    })) || []

  return (
    <DashboardShell>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1.1fr)]">
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { label: 'Completed mocks', value: summary.completedMocks },
              { label: 'Aptitude rounds', value: summary.completedAptitude },
              { label: 'Avg mock score', value: summary.averageMockScore },
            ].map((k) => (
              <motion.div key={k.label} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
                <GlassCard className="p-5">
                  <p className="text-[10px] uppercase tracking-[0.3em] text-slate-500">{k.label}</p>
                  <p className="mt-3 text-4xl font-semibold text-white">
                    <AnimatedCounter value={Number(k.value) || 0} />
                  </p>
                  <Link to="/progress" className="mt-3 inline-block text-xs text-cyan-300 hover:underline">
                    View arcs →
                  </Link>
                </GlassCard>
              </motion.div>
            ))}
          </div>

          <GlassCard className="p-6 pt-10">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-cyan-300/80">
                  Animated Charts
                </p>
                <h2 className="font-display text-xl text-white">Score momentum</h2>
              </div>
              <div className="flex gap-2">
                <Link to="/mock-interview">
                  <NeonButton className="text-xs">Launch mock</NeonButton>
                </Link>
                <Link to="/aptitude">
                  <NeonButton variant="ghost" className="text-xs">
                    Aptitude sprint
                  </NeonButton>
                </Link>
              </div>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={spark.length ? spark : [{ name: '-', v: 0 }]}>
                  <defs>
                    <linearGradient id="dashFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.6} />
                      <stop offset="100%" stopColor="#a855f7" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" stroke="#64748b" tickLine={false} axisLine={false} />
                  <YAxis stroke="#64748b" tickLine={false} axisLine={false} />
                  <Tooltip
                    cursor={{ stroke: '#22d3ee', strokeDasharray: '4 8' }}
                    contentStyle={{
                      borderRadius: 16,
                      border: '1px solid rgb(148 163 184 / 0.2)',
                      background: 'rgba(8,11,26,0.92)',
                      color: '#e2e8f0',
                    }}
                  />
                  <Area type="monotone" dataKey="v" stroke="#22d3ee" strokeWidth={2} fillOpacity={1} fill="url(#dashFill)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>

          <GlassCard className="p-6 pt-10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-fuchsia-300/80">
              Topic constellation
            </p>
            <p className="font-display mb-6 text-xl text-white">Prep radar · progress tracking</p>
            <div className="flex h-64 items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart cx="50%" cy="50%" innerRadius="20%" outerRadius="100%" data={radial.length ? radial : [{ name: '-', value: 40, topic: '-' }]}>
                  <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                  <RadialBar background dataKey="value" cornerRadius={12} clockWise />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 16,
                      background: '#0f172a',
                      border: '1px solid rgb(148 163 184 / 0.2)',
                    }}
                    formatter={(value, _name, item) => [`${item?.payload?.topic ?? ''}: ${value}%`, 'Topic']}
                  />
                </RadialBarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </div>

        <div className="space-y-6">
          <GlassCard className="p-6 pt-10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-violet-300/85">AI Assistance</p>
            <p className="font-display mb-4 text-xl text-white">Adaptive suggestions</p>
            {!insights?.weakAreas ? (
              <p className="text-sm text-slate-400">Calibrating your profile...</p>
            ) : (
              <ul className="space-y-3 text-sm text-slate-200">
                {insights.weakAreas.map((w) => (
                  <li key={w} className="flex items-start gap-2">
                    <span className="mt-1 inline-block h-1.5 w-1.5 rounded-full bg-cyan-400" />
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-4 text-xs leading-relaxed text-slate-500">{insights?.tips}</p>
            <NeonButton
              variant="ghost"
              className="mt-6 w-full text-xs"
              type="button"
              onClick={async () => {
                try {
                  const { data } = await api.post('/api/ai/recommend-topics', {
                    weakAreas: insights.weakAreas,
                  })
                  const msg = document.getElementById('recBox')
                  if (msg)
                    msg.textContent = data.recommendations?.slice(0, 6)?.join(' · ') || 'Keep practicing.'
                  // eslint-disable-next-line no-empty
                } catch {}
              }}
            >
              Pull topic micro-plan
            </NeonButton>
            <p id="recBox" className="mt-3 rounded-2xl border border-dashed border-white/10 bg-slate-950/40 px-3 py-2 text-xs text-slate-400" />
          </GlassCard>

          <GlassCard className="p-6 pt-10">
            <p className="font-display mb-4 text-xl text-white">Signals</p>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between rounded-2xl border border-white/10 bg-slate-950/55 px-3 py-2">
                <span className="text-slate-400">Latest mock</span>
                <span className="font-semibold text-white">
                  {summary.latestMockScore != null ? `${summary.latestMockScore}/100` : '—'}
                </span>
              </div>
              <div className="flex justify-between rounded-2xl border border-white/10 bg-slate-950/55 px-3 py-2">
                <span className="text-slate-400">Latest aptitude</span>
                <span className="font-semibold text-white">
                  {summary.latestAptitudeScore != null ? `${summary.latestAptitudeScore}%` : '—'}
                </span>
              </div>
              <div className="flex justify-between rounded-2xl border border-white/10 bg-slate-950/55 px-3 py-2">
                <span className="text-slate-400">Rolling aptitude avg</span>
                <span className="font-semibold text-emerald-300">{summary.averageAptitudeScore}%</span>
              </div>
            </div>
          </GlassCard>

          <Link to="/experiences">
            <GlassCard tilt className="relative overflow-hidden p-8">
              <div className="absolute inset-0 bg-gradient-to-br from-violet-500/10 via-transparent to-cyan-400/25" />
              <div className="relative font-display text-2xl text-white">Stories from peers</div>
              <p className="relative mt-2 text-sm text-slate-400">
                Read interview arcs, annotate tips, escalate signal for your cohort.
              </p>
            </GlassCard>
          </Link>
        </div>
      </div>
    </DashboardShell>
  )
}
