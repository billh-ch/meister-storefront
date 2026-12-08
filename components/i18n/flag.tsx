/**
 * Small inline SVG flags for the language selector. Inline SVG rather than
 * flag emoji, which Windows renders as two letters instead of a flag.
 * Decorative: the language name or the button's label carries the meaning.
 */
export default function Flag({ locale, className }: { locale: 'en' | 'el'; className?: string }) {
  const frame = `inline-block h-3.5 w-5 shrink-0 overflow-hidden rounded-[2px] ring-1 ring-foreground/20 ${className ?? ''}`
  if (locale === 'el') {
    return (
      <svg aria-hidden="true" viewBox="0 0 27 18" className={frame} preserveAspectRatio="none">
        <rect width="27" height="18" className="fill-flag-gr-blue" />
        {[2, 6, 10, 14].map(y => <rect key={y} y={y} width="27" height="2" className="fill-flag-white" />)}
        <rect width="10" height="10" className="fill-flag-gr-blue" />
        <rect y="4" width="10" height="2" className="fill-flag-white" />
        <rect x="4" width="2" height="10" className="fill-flag-white" />
      </svg>
    )
  }
  // Union Jack, simplified for ~20px: the off-centre red diagonals are drawn centred.
  return (
    <svg aria-hidden="true" viewBox="0 0 60 30" className={frame} preserveAspectRatio="none">
      <rect width="60" height="30" className="fill-flag-uk-blue" />
      <path d="M0,0 L60,30 M60,0 L0,30" strokeWidth="6" className="stroke-flag-white" />
      <path d="M0,0 L60,30 M60,0 L0,30" strokeWidth="2" className="stroke-flag-uk-red" />
      <path d="M30,0 V30 M0,15 H60" strokeWidth="10" className="stroke-flag-white" />
      <path d="M30,0 V30 M0,15 H60" strokeWidth="6" className="stroke-flag-uk-red" />
    </svg>
  )
}
