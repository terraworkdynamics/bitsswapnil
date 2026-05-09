import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard,
  Mic2,
  Brain,
  TrendingUp,
  BookOpenCheck,
  Shield,
  User,
  Menu,
  X,
  LogOut,
  Sparkles,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import NeonButton from '../NeonButton.jsx'

const nav = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/mock-interview', label: 'Mock Interview', icon: Mic2 },
  { to: '/aptitude', label: 'Aptitude Lab', icon: Brain },
  { to: '/progress', label: 'Progress', icon: TrendingUp },
  { to: '/experiences', label: 'Stories', icon: BookOpenCheck },
  { to: '/profile', label: 'Profile', icon: User },
]

export default function DashboardShell({ children }) {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <FloatingOrbs />

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col gap-8 border-r border-white/10 bg-[#070b18]/72 p-8 backdrop-blur-2xl md:flex">
        <Brand />
        <NavList extra={isAdmin} />
        <ProfileMini user={user} onLogout={() => { logout(); navigate('/') }} />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-sm md:hidden"
            onClick={() => setOpen(false)}
          >
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 260, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-[78%] max-w-xs flex-col gap-6 border-r border-white/10 bg-[#060814]/96 p-6 backdrop-blur-2xl"
            >
              <div className="flex items-center justify-between">
                <Brand small />
                <button type="button" className="rounded-xl p-2 text-slate-300" onClick={() => setOpen(false)}>
                  <X className="h-5 w-5" />
                </button>
              </div>
              <NavList extra={isAdmin} onNavigate={() => setOpen(false)} />
              <ProfileMini user={user} onLogout={() => { logout(); navigate('/') }} />
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="md:pl-72">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-[#050816]/55 px-4 py-4 backdrop-blur-2xl md:px-10">
          <div className="flex items-center gap-3 md:hidden">
            <button
              type="button"
              className="rounded-2xl border border-white/10 bg-white/5 p-2 text-slate-200"
              onClick={() => setOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </button>
            <Brand small inline />
          </div>
          <div className="hidden md:block">
            <p className="text-[11px] font-semibold uppercase tracking-[0.35em] text-cyan-300/80">
              Live prep cockpit
            </p>
            <h1 className="font-display text-xl font-semibold text-white">
              Welcome back, {user?.name?.split(' ')[0] || 'explorer'}
            </h1>
          </div>
          <div className="flex gap-2">
            <NeonButton variant="ghost" className="hidden md:inline-flex">
              Spark session
            </NeonButton>
            <NeonButton
              variant="ghost"
              className="rounded-full px-3 py-2"
              type="button"
              onClick={() => navigate('/profile')}
            >
              <User className="h-4 w-4" />
            </NeonButton>
          </div>
        </header>
        <main className="px-4 pb-16 pt-6 md:px-10">{children}</main>
      </div>
    </div>
  )
}

function Brand({ small = false, inline = false }) {
  return (
    <Link
      to="/dashboard"
      className={`font-display flex items-center gap-2 ${small ? 'text-base' : 'text-xl'} font-semibold tracking-tight text-white ${inline ? '' : 'mb-2'}`}
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500/80 to-fuchsia-600/80 shadow-[0_0_24px_-4px_rgb(34_211_238/0.9)]">
        <Sparkles className="h-4 w-4 text-slate-950" />
      </span>
      PrepAura
    </Link>
  )
}

function NavList({ onNavigate, extra }) {
  return (
    <nav className="flex flex-1 flex-col gap-1 text-sm">
      {nav.map((item) => (
        <NavRow key={item.to} {...item} onNavigate={onNavigate} />
      ))}
      {extra && (
        <NavRow
          to="/admin"
          label="Admin"
          icon={Shield}
          accent
          onNavigate={onNavigate}
        />
      )}
    </nav>
  )
}

function NavRow({ to, label, icon: Icon, accent, onNavigate }) {
  return (
    <NavLink
      to={to}
      onClick={onNavigate}
      className={({ isActive }) =>
        `group flex items-center gap-3 rounded-2xl px-3 py-2.5 transition ${
          isActive
            ? 'bg-gradient-to-r from-cyan-500/15 to-fuchsia-500/10 text-white shadow-[0_0_30px_-10px_rgb(34_211_238/0.8)]'
            : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'
        } ${accent ? 'border border-fuchsia-500/25' : ''}`
      }
    >
      <Icon className="h-4 w-4 shrink-0 text-cyan-300/80" />
      <span className="font-medium">{label}</span>
    </NavLink>
  )
}

function ProfileMini({ user, onLogout }) {
  return (
    <div className="glass rounded-3xl p-4">
      <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Signed in</p>
      <p className="mt-1 truncate font-medium text-slate-100">{user?.name}</p>
      <p className="truncate text-xs text-slate-400">{user?.email}</p>
      <button
        type="button"
        onClick={onLogout}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
      >
        <LogOut className="h-3.5 w-3.5" />
        Logout
      </button>
    </div>
  )
}

function FloatingOrbs() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <motion.div
        className="absolute -left-32 top-10 h-72 w-72 rounded-full bg-fuchsia-600/25 blur-3xl"
        animate={{ x: [0, 40, 0], y: [0, 20, 0] }}
        transition={{ duration: 18, repeat: Infinity }}
      />
      <motion.div
        className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-cyan-500/20 blur-3xl"
        animate={{ x: [0, -30, 0], y: [0, -25, 0] }}
        transition={{ duration: 22, repeat: Infinity }}
      />
    </div>
  )
}
