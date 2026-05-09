import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext.jsx'
import GlassCard from '../components/GlassCard.jsx'
import NeonButton from '../components/NeonButton.jsx'
import FloatingParticles from '../components/FloatingParticles.jsx'
import PublicNavbar from '../components/layout/PublicNavbar.jsx'

export default function Login() {
  const nav = useNavigate()
  const loc = useLocation()
  const from = loc.state?.from || '/dashboard'
  const { login } = useAuth()
  const [email, setEmail] = useState('student@prep.io')
  const [password, setPassword] = useState('Student123!')
  const [busy, setBusy] = useState(false)

  async function onSubmit(e) {
    e.preventDefault()
    setBusy(true)
    try {
      await login(email, password)
      toast.success('Welcome back!')
      nav(from)
    } catch {
      /* toast via axios */
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden pb-24 pt-32">
      <FloatingParticles />
      <PublicNavbar
        rightSlot={
          <Link to="/signup">
            <NeonButton variant="ghost" className="text-xs md:text-sm">
              Create account
            </NeonButton>
          </Link>
        }
      />
      <div className="mx-auto grid max-w-6xl gap-12 px-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center">
        <motion.div initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
          <p className="text-xs font-semibold uppercase tracking-[0.38em] text-cyan-300/80">
            Secure JWT session
          </p>
          <h1 className="font-display text-balance text-4xl font-semibold text-white sm:text-5xl">
            Glide into your <span className="text-gradient">prep cockpit.</span>
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-slate-300">
            Glassmorphism interface, kinetic motion, and real-time aptitude & mock drills — tuned for placements.
          </p>
        </motion.div>
        <GlassCard tilt className="p-8 sm:p-10">
          <h2 className="font-display text-2xl text-white">Sign in</h2>
          <p className="mt-2 text-xs text-slate-400">
            Demo credentials pre-filled · <span className="text-cyan-300">student@prep.io</span>
          </p>
          <form className="mt-8 flex flex-col gap-4 text-sm" onSubmit={onSubmit}>
            <label className="space-y-1 text-slate-200">
              <span className="text-xs uppercase tracking-wide text-slate-400">Email</span>
              <input
                className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-slate-100 outline-none ring-cyan-500/40 placeholder:text-slate-500 focus:ring-2"
                placeholder="you@college.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label className="space-y-1 text-slate-200">
              <span className="text-xs uppercase tracking-wide text-slate-400">Password</span>
              <input
                type="password"
                className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-slate-100 outline-none ring-fuchsia-500/40 placeholder:text-slate-500 focus:ring-2"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            <NeonButton type="submit" disabled={busy} className="mt-4 w-full">
              {busy ? 'Signing in…' : 'Continue'}
            </NeonButton>
          </form>
          <p className="mt-6 text-center text-xs text-slate-400">
            New here?{' '}
            <Link className="text-cyan-300 hover:underline" to="/signup">
              Start free
            </Link>
          </p>
        </GlassCard>
      </div>
    </div>
  )
}
