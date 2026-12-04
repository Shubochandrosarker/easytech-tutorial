'use client'

import ReactMarkdown from 'react-markdown'

// Renders markdown content inside a consistent prose style.
export function Markdown({ children, className }: { children: string; className?: string }) {
  return (
    <div className={`notes-prose ${className || ''}`}>
      <ReactMarkdown>{children}</ReactMarkdown>
    </div>
  )
}
