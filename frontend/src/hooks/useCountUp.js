import { useLayoutEffect, useRef } from 'react'

export default function useCountUp(target, { duration = 1600, pad = 0 } = {}) {
  const ref = useRef(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const format = (n) => String(Math.round(n)).padStart(pad, '0')

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion || !('IntersectionObserver' in window)) {
      el.textContent = format(target)
      return
    }

    el.textContent = format(0)
    let raf
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      const start = performance.now()
      const tick = (now) => {
        const t = Math.min((now - start) / duration, 1)
        el.textContent = format(target * (1 - Math.pow(1 - t, 3))) // ralentit vers la fin
        if (t < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }, { threshold: 0.4 })

    observer.observe(el)
    return () => { observer.disconnect(); cancelAnimationFrame(raf) }
  }, [target, duration, pad])

  return ref
}