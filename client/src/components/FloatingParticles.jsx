import { motion } from 'framer-motion'

const blobs = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  x: `${(Math.sin(i) * 40 + 50).toFixed(1)}%`,
  y: `${(Math.cos(i * 1.3) * 35 + 50).toFixed(1)}%`,
  delay: i * 0.15,
  size: 3 + (i % 5) * 2,
}))

export default function FloatingParticles({ className = '' }) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden>
      {blobs.map((b) => (
        <motion.span
          key={b.id}
          className="absolute rounded-full bg-cyan-400/15 blur-sm"
          style={{ left: b.x, top: b.y, width: b.size, height: b.size }}
          animate={{ y: [0, -18, 0], opacity: [0.2, 0.55, 0.2] }}
          transition={{ duration: 5 + (b.id % 4), repeat: Infinity, delay: b.delay }}
        />
      ))}
    </div>
  )
}
