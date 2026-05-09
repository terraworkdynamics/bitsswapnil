import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'

export default function PublicNavbar({ rightSlot }) {
  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed inset-x-0 top-4 z-50 flex justify-center px-4"
    >
      <div className="flex w-full max-w-6xl items-center justify-between rounded-full border border-white/10 bg-slate-950/55 px-4 py-3 shadow-[0_20px_60px_-20px_rgb(168_85_247/0.45)] backdrop-blur-2xl">
        <Link to="/" className="font-display flex items-center gap-2 text-lg font-semibold tracking-tight text-slate-50">
          <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500/70 to-violet-600/80 shadow-[0_0_26px_-4px_rgb(34_211_238/0.9)]">
            <Sparkles className="h-4 w-4 text-slate-950" />
          </span>
          PrepAura
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-slate-300 md:flex">
          <a href="#features" className="hover:text-white">
            Features
          </a>
          <a href="#demo" className="hover:text-white">
            AI Demo
          </a>
          <a href="#faq" className="hover:text-white">
            FAQ
          </a>
        </nav>
        <div className="flex items-center gap-2">{rightSlot}</div>
      </div>
    </motion.header>
  )
}
