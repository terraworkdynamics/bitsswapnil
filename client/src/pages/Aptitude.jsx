import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import api from '../services/api.js'
import DashboardShell from '../components/layout/DashboardShell.jsx'
import GlassCard from '../components/GlassCard.jsx'
import NeonButton from '../components/NeonButton.jsx'

const CATEGORIES = ['Quantitative', 'Logical Reasoning', 'Verbal']

export default function Aptitude() {
  const [category, setCategory] = useState('Quantitative')
  const [test, setTest] = useState(null)
  const [current, setCurrent] = useState(0)
  const [chosen, setChosen] = useState(null)
  const [responses, setResponses] = useState([])
  const [seconds, setSeconds] = useState(600)
  const [result, setResult] = useState(null)
  const [timedOut, setTimedOut] = useState(false)
  const startedAt = useRef(null)
  const timerRef = useRef(null)
  const submittedRef = useRef(false)

  const stopTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current)
    timerRef.current = null
  }, [])

  const handleSubmit = useCallback(
    async (fromTimer = false) => {
      if (!test || submittedRef.current) return
      submittedRef.current = true
      stopTimer()

      let map = [...responses]
      const qid = test.questions[current]?.id
      if (chosen !== null && qid) {
        const idx = map.findIndex((r) => r.questionId === qid)
        const row = { questionId: qid, selectedIndex: chosen }
        if (idx >= 0) map[idx] = row
        else map.push(row)
      }

      const elapsed = Math.max(1, Math.floor((Date.now() - (startedAt.current || Date.now())) / 1000))
      const timeUsed = fromTimer ? test.durationSeconds ?? 600 : elapsed

      try {
        const { data } = await api.post(`/api/aptitude/${test._id}/submit`, {
          responses: map,
          timeUsedSeconds: timeUsed,
        })
        setResult(data)
        setTest(data.test)
        toast.success(`Scored · ${data.test.score}%`)
      } catch {
        submittedRef.current = false
      }
    },
    [test, responses, chosen, current, stopTimer]
  )

  useEffect(() => () => stopTimer(), [stopTimer])

  useEffect(() => {
    if (!test || test.status !== 'in_progress') return
    submittedRef.current = false
    setTimedOut(false)
    const dur = test.durationSeconds || 600
    setSeconds(dur)
    startedAt.current = Date.now()

    timerRef.current = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          stopTimer()
          setTimedOut(true)
          toast.error('Time exhausted — finalize now.')
          return 0
        }
        return s - 1
      })
    }, 1000)

    return () => stopTimer()
  }, [test?._id, test?.status, stopTimer])

  useEffect(() => {
    const qid = test?.questions?.[current]?.id
    if (!qid || !test) return
    const ex = responses.find((r) => r.questionId === qid)
    setChosen(ex !== undefined ? ex.selectedIndex : null)
  }, [current, test, responses])

  async function start() {
    submittedRef.current = false
    setTimedOut(false)
    setResult(null)
    const { data } = await api.post('/api/aptitude/start', {
      category,
      questionCount: 5,
      durationSeconds: 600,
    })
    setTest(data.test)
    setCurrent(0)
    setResponses([])
    toast.success('Question bank streamed')
  }

  function selectOption(i) {
    if (timedOut || test?.status !== 'in_progress') return
    const qid = test?.questions[current]?.id
    if (!qid) return
    setChosen(i)
    setResponses((prev) => {
      const next = [...prev.filter((r) => r.questionId !== qid), { questionId: qid, selectedIndex: i }]
      return next
    })
  }

  async function nextQ() {
    if (!test || timedOut || test.status !== 'in_progress') return
    if (chosen === null) {
      toast.error('Pick an option')
      return
    }
    if (current >= test.questions.length - 1) await handleSubmit()
    else setCurrent((c) => c + 1)
  }

  const active = test?.questions?.[current]
  const inLane = test?.status === 'in_progress' && !result

  return (
    <DashboardShell>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.85fr)]">
        <GlassCard className="space-y-6 p-8">
          <header className="flex flex-wrap justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-fuchsia-300/80">
                Aptitude arenas
              </p>
              <h1 className="font-display text-3xl text-white">Timed multiple choice</h1>
            </div>
            {inLane && (
              <div className="rounded-3xl border border-white/10 bg-slate-950/65 px-5 py-2 text-center font-mono text-xl text-amber-100">
                {String(Math.floor(seconds / 60)).padStart(2, '0')}:{String(seconds % 60).padStart(2, '0')}
              </div>
            )}
          </header>

          <div className="flex flex-wrap gap-4">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                disabled={inLane}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.15em] ${
                  category === c
                    ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-100'
                    : 'border-white/10 bg-white/5 text-slate-300'
                }`}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>

          {!test && (
            <NeonButton type="button" className="w-full" onClick={start}>
              Spawn test lane
            </NeonButton>
          )}

          {test?.status === 'in_progress' && active && (
            <>
              <AnimatePresence mode="wait">
                <motion.div
                  key={current}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  className="space-y-4"
                >
                  <p className="text-[11px] uppercase tracking-[0.25em] text-slate-500">
                    Item {current + 1}/{test.questions.length} · {category}
                  </p>
                  <p className="text-lg text-slate-50">{active.text}</p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {active.options.map((opt, idx) => (
                      <button
                        key={opt}
                        type="button"
                        disabled={timedOut}
                        onClick={() => selectOption(idx)}
                        className={`rounded-2xl border px-4 py-3 text-left text-sm transition disabled:opacity-40 ${
                          chosen === idx
                            ? 'border-cyan-400/60 bg-cyan-500/15 text-white'
                            : 'border-white/10 bg-slate-950/50 text-slate-200 hover:border-white/25'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>

              {(timedOut || seconds === 0) && (
                <div className="rounded-3xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
                  Timer locked —{' '}
                  <button type="button" className="font-semibold text-white underline" onClick={() => handleSubmit(true)}>
                    submit current answers now
                  </button>
                  .
                </div>
              )}

              <div className="flex flex-wrap gap-3">
                <NeonButton type="button" onClick={nextQ} disabled={timedOut}>
                  {current === test.questions.length - 1 ? 'Submit lane' : 'Next item'}
                </NeonButton>
                <NeonButton type="button" variant="ghost" disabled={timedOut || current <= 0} onClick={() => setCurrent((c) => Math.max(0, c - 1))}>
                  Prev
                </NeonButton>
              </div>
            </>
          )}

          {result && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-3xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-sm text-emerald-50"
            >
              <p className="font-display text-2xl text-white">{result.test.score}%</p>
              <p className="mt-2 text-xs text-emerald-100/90">
                Correct {result.correctCount}/{result.test.totalQuestions} · category {result.test.category}
              </p>
              <NeonButton
                className="mt-4"
                type="button"
                variant="ghost"
                onClick={() => {
                  submittedRef.current = false
                  setTest(null)
                  setResult(null)
                  setTimedOut(false)
                  setChosen(null)
                  setResponses([])
                  setCurrent(0)
                }}
              >
                Run another lane
              </NeonButton>
            </motion.div>
          )}
        </GlassCard>

        <GlassCard className="space-y-4 p-6 text-sm text-slate-300">
          <p className="font-display text-lg text-white">Schema touchpoint</p>
          <p>
            Each attempt persists as Mongo `AptitudeTests`: question snapshots, timed responses, and computed deltas for
            analytics + admin overlays.
          </p>
          <div className="rounded-3xl border border-white/10 bg-black/35 p-3 text-[11px] text-slate-400">
            Responses array shape: questionId + selectedIndex; validated on the Express layer.
          </div>
        </GlassCard>
      </div>
    </DashboardShell>
  )
}
