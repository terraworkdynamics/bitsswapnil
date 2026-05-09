import { motion } from 'framer-motion'

export default function GlassCard({
  children,
  className = '',
  tilt = false,
  delay = 0,
  ...motionProps
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1], delay }}
      whileHover={
        tilt
          ? { rotateX: -2, rotateY: 2, translateY: -4, transition: { type: 'spring', stiffness: 260, damping: 20 } }
          : { y: -2 }
      }
      style={{ transformStyle: 'preserve-3d' }}
      className={`rounded-3xl glass ${tilt ? 'glass-hover perspective-[1000px]' : ''} ${className}`}
      {...motionProps}
    >
      {children}
    </motion.div>
  )
}
