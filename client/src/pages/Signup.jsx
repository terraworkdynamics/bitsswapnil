import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext.jsx'
import GlassCard from '../components/GlassCard.jsx'
import NeonButton from '../components/NeonButton.jsx'
import FloatingParticles from '../components/FloatingParticles.jsx'
import PublicNavbar from '../components/layout/PublicNavbar.jsx'

export default function Signup() {
  const navigate = useNavigate()
  const { register } = useAuth()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [busy, setBusy] = useState(false)

  async function onSubmit(e) {
    e.preventDefault()
    setBusy(true)
    try {
      await register(form)
      toast.success('Account ready — meet your dashboard.')
      navigate('/dashboard')
    } catch {
      /* toast */
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden pb-24 pt-32">
      <FloatingParticles />
      <PublicNavbar
        rightSlot={
          <Link to="/login">
            <NeonButton variant="ghost" className="text-xs md:text-sm">
              I have an account
            </NeonButton>
          </Link>
        }
      />
      <div className="mx-auto grid max-w-6xl gap-12 px-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center">
        <motion.div initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
          <p className="text-xs font-semibold uppercase tracking-[0.38em] text-fuchsia-300/80">
            Student-first vault
          </p>
          <h1 className="font-display text-balance text-4xl font-semibold text-white sm:text-5xl">
            Architect your <span className="text-gradient">interview flywheel.</span>
          </h1>
          <ul className="space-y-3 text-sm text-slate-300">
            <li>• Role-aware mock interviews with AI prompts</li>
            <li>• Aptitude categories with live timers</li>
            <li>• Progress radar + peer interview stories</li>
          </ul>
        </motion.div>
        <GlassCard tilt className="p-8 sm:p-10">
          <h2 className="font-display text-2xl text-white">Create student account</h2>
          <p className="mt-2 text-xs text-slate-400">Admin accounts are provisioned via seed script.</p>
          <form className="mt-8 flex flex-col gap-4 text-sm" onSubmit={onSubmit}>
            {['name', 'email', 'password'].map((field) => (
              <label key={field} className="space-y-1 text-slate-200">
                <span className="text-xs uppercase tracking-wide text-slate-400">{field}</span>
                <input
                  className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-slate-100 outline-none ring-violet-500/40 placeholder:text-slate-500 focus:ring-2"
                  type={field === 'password' ? 'password' : field === 'email' ? 'email' : 'text'}
                  value={form[field]}
                  placeholder={field}
                  minLength={field === 'password' ? 6 : undefined}
                  onChange={(e) => setForm((f) => ({ ...f, [field]: e.target.value }))}
                />
              </label>
            ))}
            <NeonButton type="submit" disabled={busy} className="mt-4 w-full">
              {busy ? 'Creating…' : 'Launch workspace'}
            </NeonButton>
          </form>
          <p className="mt-6 text-center text-xs text-slate-400">
            Returning?{' '}
            <Link className="text-cyan-300 hover:underline" to="/login">
              Sign in
            </Link>
          </p>
        </GlassCard>
      </div>
    </div>
  )
}
