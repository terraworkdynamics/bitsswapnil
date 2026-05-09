import { motion } from 'framer-motion'

export default function NeonButton({
  children,
  variant = 'primary',
  className = '',
  type = 'button',
  disabled,
  ...rest
}) {
  const variants = {
    primary:
      'bg-gradient-to-r from-cyan-500/85 via-fuchsia-500/80 to-violet-500/85 text-slate-950 shadow-[0_0_36px_-6px_rgb(34_211_238/0.85)] hover:brightness-110',
    ghost:
      'bg-white/5 text-slate-100 border border-white/10 hover:border-cyan-400/40 hover:bg-white/10',
    danger: 'bg-rose-500/90 text-white shadow-[0_0_24px_-4px_rgb(244_63_94/0.8)]',
  }

  return (
    <motion.button
      type={type}
      disabled={disabled}
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      className={`relative inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-semibold tracking-wide transition focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/80 disabled:opacity-50 ${variants[variant]} ${className}`}
      {...rest}
    >
      {children}
    </motion.button>
  )
}
