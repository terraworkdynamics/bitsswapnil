import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import api from '../services/api.js'
import DashboardShell from '../components/layout/DashboardShell.jsx'
import GlassCard from '../components/GlassCard.jsx'
import NeonButton from '../components/NeonButton.jsx'

export default function MockInterview() {
  const [difficulty, setDifficulty] = useState('Intermediate')
  const [roleFocus, setRoleFocus] = useState('Software Engineer')
  const [session, setSession] = useState(null)
  const [index, setIndex] = useState(0)
  const [answer, setAnswer] = useState('')
  const [seconds, setSeconds] = useState(0)
  const [busy, setBusy] = useState(false)
  const timerRef = useRef(null)

  useEffect(() => {
    return () => clearInterval(timerRef.current)
  }, [])

  useEffect(() => {
    if (!session || session.status !== 'in_progress') return
    const dur = session.timerSeconds ?? 900
    setSeconds(session.remainingSeconds ?? dur)
    clearInterval(timerRef.current)
    timerRef.current = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          clearInterval(timerRef.current)
          toast.error('Timer ended — wrap up and finish.')
          return 0
        }
        return s - 1
      })
    }, 1000)
    return () => clearInterval(timerRef.current)
  }, [session])

  async function start() {
    setBusy(true)
    try {
      const { data } = await api.post('/api/interviews/start', { difficulty, roleFocus })
      setSession(data.interview)
      setIndex(0)
      setAnswer('')
      toast.success('AI blueprint loaded')
    } finally {
      setBusy(false)
    }
  }

  async function persistAnswer(goNext = false) {
    if (!session) return
    await api.patch(`/api/interviews/${session._id}/answer`, {
      index,
      answer,
      remainingSeconds: seconds,
    })
    const { data } = await api.get(`/api/interviews/${session._id}`)
    const inv = data.interview
    setSession(inv)
    if (goNext) {
      const last = (inv.questions?.length ?? 1) - 1
      const ni = Math.min(last, index + 1)
      setIndex(ni)
      setAnswer(inv.answers?.[ni]?.answer || '')
    } else {
      setAnswer(inv.answers?.[index]?.answer || '')
    }
    toast.success(goNext ? 'Saved · advancing' : 'Draft saved')
  }

  async function finish() {
    if (!session) return
    setBusy(true)
    try {
      await api.patch(`/api/interviews/${session._id}/answer`, {
        index,
        answer,
        remainingSeconds: seconds,
      })
      const { data } = await api.post(`/api/interviews/${session._id}/finish`, { remainingSeconds: seconds })
      setSession(data.interview)
      clearInterval(timerRef.current)
      toast.success(`Session scored · overall ${data.interview.totalScore}/100`)
    } finally {
      setBusy(false)
    }
  }

  const activeQ = session?.questions?.[index]?.text
  const totalQ = session?.questions?.length || 0

  return (
    <DashboardShell>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.9fr)]">
        <GlassCard className="space-y-6 p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-cyan-300/80">
                Mock interview · timer native
              </p>
              <h1 className="font-display text-3xl text-white">AI-generated drill room</h1>
            </div>
            <div className="rounded-3xl border border-white/10 bg-slate-950/60 px-5 py-3 text-center">
              <p className="text-[10px] uppercase tracking-[0.25em] text-slate-500">Session clock</p>
              <p className="font-mono text-2xl text-cyan-200">
                {String(Math.floor(seconds / 60)).padStart(2, '0')}:{String(seconds % 60).padStart(2, '0')}
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1 text-xs text-slate-300">
              Difficulty
              <select
                className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-2 text-sm text-white"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                disabled={!!session}
              >
                {['Beginner', 'Intermediate', 'Advanced'].map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1 text-xs text-slate-300">
              Role focus
              <input
                className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-2 text-sm text-white"
                value={roleFocus}
                onChange={(e) => setRoleFocus(e.target.value)}
                disabled={!!session}
              />
            </label>
          </div>

          {!session ? (
            <NeonButton type="button" disabled={busy} className="w-full" onClick={start}>
              {busy ? 'Spinning questions…' : 'Initialize mock interview'}
            </NeonButton>
          ) : (
            <>
              <AnimatePresence mode="wait">
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-3 rounded-3xl border border-cyan-500/20 bg-slate-950/60 p-5"
                >
                  <p className="text-[11px] uppercase tracking-[0.25em] text-slate-500">
                    Question {index + 1} / {totalQ}
                  </p>
                  <p className="text-sm leading-relaxed text-slate-100">{activeQ}</p>
                </motion.div>
              </AnimatePresence>
              <textarea
                className="min-h-[160px] w-full rounded-3xl border border-white/10 bg-slate-950/60 p-4 text-sm text-slate-100 outline-none ring-cyan-500/30 focus:ring-2"
                placeholder="Structure with STAR when relevant — we score length + signal keywords heuristically."
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                disabled={session.status !== 'in_progress'}
              />
              <div className="flex flex-wrap gap-3">
                <NeonButton type="button" variant="ghost" onClick={() => persistAnswer(false)} disabled={session.status !== 'in_progress'}>
                  Save draft
                </NeonButton>
                <NeonButton
                  type="button"
                  variant="ghost"
                  onClick={() => persistAnswer(true)}
                  disabled={session.status !== 'in_progress' || index >= totalQ - 1}
                >
                  Save & next
                </NeonButton>
                <NeonButton type="button" onClick={finish} disabled={busy || session.status !== 'in_progress'}>
                  Finish & score
                </NeonButton>
              </div>
              {session.status === 'completed' && (
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="rounded-3xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-100"
                >
                  Interview complete · aggregate {session.totalScore}/{session.maxScore}. AI notes: {session.aiNotes}
                </motion.div>
              )}
            </>
          )}
        </GlassCard>

        <div className="space-y-4">
          <GlassCard className="p-6 text-sm text-slate-300">
            <p className="font-display text-lg text-white">How scoring works</p>
            <p className="mt-3 leading-relaxed">
              Demo tier uses answer length + keyword alignment per difficulty. Swap in OpenAI rubrics via env without
              touching routes.
            </p>
          </GlassCard>
          <GlassCard className="p-6 text-xs text-slate-400">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">Session meta</p>
            {session ? (
              <pre className="overflow-x-auto rounded-2xl bg-black/50 p-3 text-[11px] text-cyan-100/80">
                {JSON.stringify(
                  {
                    id: session._id,
                    difficulty: session.difficulty,
                    status: session.status,
                    provider: 'dummy | openai',
                  },
                  null,
                  2
                )}
              </pre>
            ) : (
              <p>Start a session to bind Mongo `MockInterviews` documents.</p>
            )}
          </GlassCard>
        </div>
      </div>
    </DashboardShell>
  )
}
