// Cover banner shared by /profile and /members/[id].
// Shows the member's cover image when set, otherwise falls back to the
// jc-aurora gradient (slow animated, no JS). Pure presentation — safe in
// server and client components alike; interactive overlays come in as
// children from the parent.

type CoverHeaderProps = {
  coverUrl: string | null
  alt?: string
  className?: string
  children?: React.ReactNode
}

export function CoverHeader({ coverUrl, alt = '', className = '', children }: CoverHeaderProps) {
  return (
    <div className={`relative overflow-hidden bg-[var(--jc-bg-raise)] ${className}`}>
      {coverUrl ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={coverUrl} alt={alt} className="h-full w-full object-cover" />
          {/* legibility scrim so overlay text/controls stay readable on any image */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070c09]/70 via-transparent to-transparent" />
        </>
      ) : (
        <div className="jc-aurora absolute inset-0">
          <div className="jc-grain absolute inset-0 opacity-20" />
        </div>
      )}
      {children}
    </div>
  )
}
