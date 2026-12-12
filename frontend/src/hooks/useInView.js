import { useEffect, useRef, useState } from 'react'

// Part de l'élément qui doit être visible avant de lancer l'animation
// 0.2 = 20 %   |   0.3 = 30 %   |   0.4 = 40 %
export const REVEAL_THRESHOLD = 0.4

export default function useInView({ threshold = REVEAL_THRESHOLD, rootMargin = '0px' } = {}) {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!('IntersectionObserver' in window)) { setInView(true); return }

    // Sécurité : si la section est plus haute que l'écran (fréquent sur mobile),
    // 40 % ne serait jamais atteint et l'animation ne partirait jamais.
    const maxRatio = (window.innerHeight * 0.9) / el.offsetHeight

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setInView(true); observer.disconnect() }
    }, { threshold: Math.min(threshold, maxRatio), rootMargin })

    observer.observe(el)
    return () => observer.disconnect()
  }, [threshold, rootMargin])

  return [ref, inView]
}
