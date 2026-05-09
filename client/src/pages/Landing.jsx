import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Sparkles,
  Mic2,
  Brain,
  LineChart,
  ShieldCheck,
  Quote,
  ChevronDown,
} from 'lucide-react'
import PublicNavbar from '../components/layout/PublicNavbar.jsx'
import GlassCard from '../components/GlassCard.jsx'
import NeonButton from '../components/NeonButton.jsx'
import FloatingParticles from '../components/FloatingParticles.jsx'
import AnimatedCounter from '../components/AnimatedCounter.jsx'

const fade = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
}

export default function Landing() {
  return (
    <div className="relative overflow-hidden">
      <FloatingParticles className="opacity-80" />
      <PublicNavbar
        rightSlot={
          <>
            <Link to="/login">
              <NeonButton variant="ghost" className="hidden text-xs sm:inline-flex md:text-sm">
                Log in
              </NeonButton>
            </Link>
            <Link to="/signup">
              <NeonButton className="text-xs md:text-sm">Start free</NeonButton>
            </Link>
          </>
        }
      />

      {/* Hero */}
      <section className="relative mx-auto flex max-w-6xl flex-col gap-12 px-4 pb-24 pt-36 md:flex-row md:items-center md:pt-40">
        <div className="flex-1 space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-500/10 px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.32em] text-cyan-200"
          >
            <Sparkles className="h-3.5 w-3.5" />
            AI-ready architecture
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="font-display text-balance text-4xl leading-tight text-white sm:text-5xl lg:text-[3.35rem]"
          >
            The <span className="text-gradient">smart cockpit</span> for placement-grade interviews.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base"
          >
            Glassmorphism UI, kinetic motion, JWT-secured workflows, and deterministic AI scaffolding you can swap for
            OpenAI in minutes — all on MongoDB-backed REST.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="flex flex-wrap gap-4"
          >
            <Link to="/signup">
              <NeonButton className="px-7 py-3 text-sm">
                Claim your cockpit
              </NeonButton>
            </Link>
            <NeonButton
              variant="ghost"
              className="border border-white/15 px-7 py-3 text-sm"
              type="button"
              onClick={() => document.getElementById('demo')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Watch AI demo
            </NeonButton>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, rotateX: 14, rotateY: -14, scale: 0.96 }}
          animate={{ opacity: 1, rotateX: 0, rotateY: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 90, damping: 16, delay: 0.08 }}
          className="relative flex flex-1 justify-center perspective-[1200px]"
        >
          <div className="relative w-full max-w-md">
            <div className="absolute -inset-8 rounded-[2.5rem] bg-gradient-to-tr from-fuchsia-500/40 via-transparent to-cyan-400/40 blur-3xl" />
            <GlassCard tilt className="relative p-6 sm:p-8">
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-400">
                Pulse board
                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] text-emerald-300">
                  live
                </span>
              </div>
              <div className="mt-6 grid grid-cols-2 gap-3 text-xs">
                {[
                  { label: 'Mock velocity', val: '3.2×' },
                  { label: 'Aptitude readiness', val: '86%' },
                ].map((c) => (
                  <div
                    key={c.label}
                    className="rounded-2xl border border-white/10 bg-slate-950/40 px-3 py-3 text-slate-200"
                  >
                    <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">{c.label}</p>
                    <p className="mt-2 text-lg font-semibold text-white">{c.val}</p>
                  </div>
                ))}
              </div>
              <div className="mt-5 h-36 rounded-2xl border border-cyan-500/15 bg-gradient-to-br from-slate-900/85 via-slate-950/92 to-black/92 p-3">
                <p className="text-[11px] text-slate-400">Momentum · last 14 sessions</p>
                <motion.div className="mt-4 flex h-20 items-end gap-1 px-2">
                  {[42, 55, 38, 64, 50, 78, 70, 92, 60, 88].map((h, i) => (
                    <motion.span
                      key={i}
                      className="flex-1 rounded-full bg-gradient-to-t from-fuchsia-500/30 to-cyan-400"
                      initial={{ height: '10%' }}
                      whileInView={{ height: `${h}%` }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.06, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    />
                  ))}
                </motion.div>
              </div>
            </GlassCard>
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto grid max-w-6xl gap-8 px-4 py-24 md:grid-cols-3">
        {[
          {
            icon: Mic2,
            title: 'AI mock corridors',
            copy: 'Timer-native interviews across beginner → advanced ladders with heuristic scoring hooks for LLMs.',
          },
          {
            icon: Brain,
            title: 'Aptitude arenas',
            copy: 'Quantitative, logical, verbal banks with deterministic timers and granular score analytics.',
          },
          {
            icon: LineChart,
            title: 'Progress radar',
            copy: 'Track topics, streaks, and aptitude drift with animated KPIs tied to JWT-protected dashboards.',
          },
          {
            icon: ShieldCheck,
            title: 'Admin governance',
            copy: 'Flag experiences, prune noise, inspect AI usage telemetry — MVC Express routes baked in.',
          },
        ].map((f, i) => (
          <motion.div key={f.title} {...fade} transition={{ ...fade.transition, delay: i * 0.05 }}>
            <GlassCard tilt className="h-full space-y-3 p-6">
              <span className="inline-flex rounded-2xl bg-cyan-500/15 p-2 text-cyan-200">
                <f.icon className="h-4 w-4" />
              </span>
              <h3 className="font-display text-lg text-white">{f.title}</h3>
              <p className="text-sm leading-relaxed text-slate-400">{f.copy}</p>
            </GlassCard>
          </motion.div>
        ))}
      </section>

      {/* AI Demo */}
      <section id="demo" className="relative border-y border-white/10 bg-gradient-to-br from-[#090b17] via-[#050713] to-[#04050d] py-24">
        <div className="pointer-events-none absolute inset-0 grid-bg opacity-40" />
        <div className="relative mx-auto flex max-w-6xl flex-col gap-14 px-4 md:flex-row md:items-start">
          <motion.div {...fade} className="flex-1 space-y-6">
            <p className="text-xs font-semibold uppercase tracking-[0.38em] text-violet-300/80">
              AI Interview Demo Section
            </p>
            <h2 className="font-display text-3xl text-white md:text-4xl">
              Swap dummy logic for <span className="text-gradient">OpenAI completions</span> without rewiring APIs.
            </h2>
            <p className="text-sm text-slate-300">
              Structured service layer emits JSON interview sets, heuristic scoring, insights, and topic graphs. Plug your
              key into <code className="text-cyan-300">OPENAI_API_KEY</code> and the generator upgrades automatically.
            </p>
            <GlassCard className="space-y-3 p-5 text-xs text-slate-200">
              <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">Dummy prompt excerpt</p>
              <pre className="overflow-x-auto rounded-2xl border border-white/10 bg-black/55 p-3 text-[11px] leading-relaxed text-cyan-100/90">{`POST /api/ai/preview-questions
{
  "difficulty": "Advanced",
  "roleFocus": "Distributed Systems Engineer"
}`}</pre>
            </GlassCard>
          </motion.div>
          <motion.div {...fade} className="flex-1">
            <GlassCard tilt className="space-y-4 p-8">
              <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Adaptive tone</p>
              <div className="space-y-3 text-sm leading-relaxed text-slate-200">
                <p>• Generates parallel behavioral + technical ladders.</p>
                <p>• Persists heuristic scores alongside future LLM rubrics.</p>
                <p>• Mirrors production-ready MVC boundaries for interns + seniors.</p>
              </div>
              <motion.div
                className="mt-6 flex gap-4 text-xs font-semibold text-slate-200"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
              >
                {['JWT', 'Express', 'Mongoose', 'Recharts', 'Motion'].map((chip) => (
                  <span
                    key={chip}
                    className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[10px] uppercase tracking-[0.18em]"
                  >
                    {chip}
                  </span>
                ))}
              </motion.div>
            </GlassCard>
          </motion.div>
        </div>
      </section>

      {/* Dashboard preview */}
      <section className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-24 lg:flex-row">
        <motion.div {...fade} className="flex-1 space-y-4">
          <h2 className="font-display text-3xl text-white">Dashboard Preview</h2>
          <p className="text-sm text-slate-300">
            Animated charts, aptitude deltas, streak heat, and contextual AI reflections — routed through React Context +
            Axios interceptors with toast-grade error ergonomics.
          </p>
        </motion.div>
        <motion.div {...fade} className="flex-1">
          <GlassCard tilt className="grid gap-4 p-8 md:grid-cols-3">
            {[
              { label: 'Mock streak', value: 9, suffix: 'd' },
              { label: 'Aptitude', value: 81, suffix: '%' },
              { label: 'Focus lift', value: 18, suffix: '%' },
            ].map((c) => (
              <div key={c.label} className="rounded-2xl bg-slate-950/60 px-4 py-5">
                <p className="text-[10px] uppercase tracking-[0.25em] text-slate-500">{c.label}</p>
                <p className="mt-2 text-3xl font-semibold text-white">
                  <AnimatedCounter value={c.value} />
                  {c.suffix}
                </p>
              </div>
            ))}
          </GlassCard>
        </motion.div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto grid max-w-6xl gap-6 px-4 pb-24 md:grid-cols-3">
        {[
          {
            quote: '“Feels closer to Linear + Apple Notes than boring LMS tools — finally a prep OS I stuck with.”',
            author: 'Aisha · IIT',
          },
          {
            quote:
              '“Timer pressure + AI prompts mirror our on-campus rounds. Admin panel cleaned toxic stories overnight.”',
            author: 'Rahul · NIT Trichy',
          },
          {
            quote:
              '“We mapped weak topics to Mongo collections and iterated fast — perfect capstone scaffolding.”',
            author: 'Mentors @ PrepGuild',
          },
        ].map((t, idx) => (
          <motion.div key={idx} {...fade} transition={{ ...fade.transition, delay: idx * 0.05 }}>
            <GlassCard tilt className="flex h-full flex-col gap-4 p-6">
              <Quote className="h-5 w-5 text-violet-300" />
              <p className="text-sm leading-relaxed text-slate-200">{t.quote}</p>
              <p className="mt-auto text-xs font-semibold text-cyan-300">{t.author}</p>
            </GlassCard>
          </motion.div>
        ))}
      </section>

      {/* Stats */}
      <section className="border-y border-white/10 bg-slate-950/40 py-16 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-8 px-4 text-center sm:text-left">
          {[
            { label: 'Mock sessions simulated', val: 12000 },
            { label: 'Aptitude items served', val: 480000 },
            { label: 'Placement offers influenced', val: 2100 },
          ].map((s) => (
            <div key={s.label}>
              <p className="text-4xl font-semibold text-white">
                <AnimatedCounter value={s.val} suffix="+" />
              </p>
              <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.3em] text-slate-500">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl px-4 py-24">
        <motion.h2 {...fade} className="font-display mb-10 text-center text-3xl text-white">
          FAQ · calm the chaos
        </motion.h2>
        <div className="space-y-4">
          {[
            {
              q: 'Is my data persisted securely?',
              a: 'Passwords hashed with bcrypt, JWT for sessions, HTTPS recommended in prod, and Atlas-ready schemas.',
            },
            {
              q: 'Does AI work offline?',
              a: 'Yes — dummy generators keep UX alive. Drop in OPENAI credentials to graduate to completions.',
            },
            {
              q: 'Can admins moderate stories?',
              a: 'Delete or flag InterviewExperiences via protected admin REST routes wired to dashboards.',
            },
          ].map((item, idx) => (
            <motion.details
              key={item.q}
              {...fade}
              className="group glass rounded-3xl px-5 py-4"
              open={idx === 0}
            >
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium text-white">
                {item.q}
                <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition group-open:rotate-180" />
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-slate-400">{item.a}</p>
            </motion.details>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 pb-16 pt-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 text-xs text-slate-500 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-2 font-display text-sm text-white">
            <Sparkles className="h-4 w-4 text-cyan-300" /> PrepAura · AI Interview Prep Stack
          </div>
          <p>© {new Date().getFullYear()} · Built as a BITS-style capstone reference architecture.</p>
          <Link to="/signup" className="text-cyan-300 hover:underline">
            Launch workspace →
          </Link>
        </div>
      </footer>
    </div>
  )
}
