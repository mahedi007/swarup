/** Soft wave edge between coloured bands. `fill` is the colour of the band the wave belongs to. */
export function Wave({ fill, flip = false, className = '' }: { fill: string; flip?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className={`${flip ? 'wave-bottom rotate-180' : 'wave-top'} ${className}`} aria-hidden>
      <path d="M0 48 C 180 8, 360 8, 540 34 S 900 78, 1080 50 S 1350 12, 1440 30 L1440 80 L0 80 Z" fill={fill} />
    </svg>
  )
}
