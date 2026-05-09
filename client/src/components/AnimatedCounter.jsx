import { useEffect, useState } from 'react'

/** Smooth eased count-up for KPI cards */
export default function AnimatedCounter({ value = 0, suffix = '' }) {
  const [shown, setShown] = useState(0)

  useEffect(() => {
    let raf = 0
    const start = performance.now()
    const from = shown
    const to = typeof value === 'number' ? value : 0
    const duration = 900

    const tick = (t) => {
      const p = Math.min(1, (t - start) / duration)
      const ease = 0.5 - Math.cos(Math.PI * p) / 2
      setShown(Math.round(from + (to - from) * ease))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  return (
    <span>
      {shown}
      {suffix}
    </span>
  )
}
