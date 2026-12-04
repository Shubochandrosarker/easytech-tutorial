'use client'

import { useEffect, useRef } from 'react'

/**
 * Adds `.is-in` to every `.jc-reveal` descendant as it scrolls into view, so
 * the shared reveal animation defined in globals.css plays. Stagger comes
 * from the inline `animationDelay` set on each card by the caller. Falls
 * back to revealing everything at once when IntersectionObserver is
 * unavailable (and `prefers-reduced-motion` is handled by globals.css).
 */
export function useRevealGroup<T extends HTMLElement>(deps: readonly unknown[] = []) {
  const containerRef = useRef<T | null>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const targets = Array.from(container.querySelectorAll<HTMLElement>('.jc-reveal'))
    if (targets.length === 0) return

    if (typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.classList.add('is-in'))
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in')
            observer.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.1 }
    )

    targets.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return containerRef
}
