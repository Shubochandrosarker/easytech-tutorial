'use client'

import { useEffect, useRef } from 'react'

/**
 * Shared IntersectionObserver for scroll reveal (threshold 0.1, once).
 * Elements start with `.jc-reveal` (hidden) and get `.is-in` when they
 * enter the viewport — the reveal animation lives in globals.css.
 */
let sharedObserver: IntersectionObserver | null = null

function getSharedObserver(): IntersectionObserver | null {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return null
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in')
            sharedObserver?.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.1 }
    )
  }
  return sharedObserver
}

/**
 * Returns a ref for an element that should reveal on scroll.
 * Falls back to instantly-visible when IntersectionObserver is missing.
 */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T | null>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = getSharedObserver()
    if (!obs) {
      el.classList.add('is-in')
      return
    }
    obs.observe(el)
    return () => obs.unobserve(el)
  }, [])

  return ref
}
