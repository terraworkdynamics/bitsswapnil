import { motion } from 'framer-motion'

export default function Loader({ label = 'Loading' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16">
      <motion.div
        className="h-12 w-12 rounded-full border-2 border-cyan-400/30 border-t-cyan-400"
        animate={{ rotate: 360 }}
        transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }}
      />
      <p className="text-sm text-slate-400">{label}</p>
    </div>
  )
}
