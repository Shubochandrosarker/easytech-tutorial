'use client'

type WordRiseProps = {
  text: string
  className?: string
  /** Delay before the first word rises, in ms. */
  baseDelay?: number
  /** Delay between words, in ms. */
  step?: number
}

/**
 * Word-by-word rising headline. Each word gets a staggered
 * `jcRise` animation; the full text stays in the accessibility tree
 * via aria-label, with the animated spans hidden from screen readers.
 */
export function WordRise({ text, className, baseDelay = 0, step = 70 }: WordRiseProps) {
  const words = text.split(' ')
  return (
    <span className={className} aria-label={text}>
      {words.map((word, i) => (
        <span
          key={`${word}-${i}`}
          aria-hidden="true"
          className="jc-rise-word"
          style={{ animationDelay: `${baseDelay + i * step}ms` }}
        >
          {word}
          {i < words.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </span>
  )
}
