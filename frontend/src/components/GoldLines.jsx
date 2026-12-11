// Decorative ribbon of gold curves (one Bezier path, shifted per strand)
import { useId } from 'react'

const STRANDS = 14

export default function GoldLines({ className = '', flip = false }) {
  // Unique gradient id per copy (a hidden copy would break a shared one)
  const gradientId = `gold-fade-${useId().replace(/:/g, '')}`
  const strands = Array.from({ length: STRANDS }, (_, i) => i)

  return (
    <svg
      className={className}
      viewBox="0 0 600 400"
      preserveAspectRatio="none"
      aria-hidden="true"
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#d4ae6a" stopOpacity="0" />
          <stop offset="0.45" stopColor="#f0d7a2" stopOpacity="0.9" />
          <stop offset="1" stopColor="#d4ae6a" stopOpacity="0" />
        </linearGradient>
      </defs>
      {strands.map((i) => (
        <path
          key={i}
          d={`M -20 ${330 - i * 4} C 160 ${360 - i * 9}, 260 ${120 + i * 6}, 620 ${40 + i * 7}`}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={i === 0 ? 1.4 : 0.6}
          opacity={1 - i / STRANDS}
        />
      ))}
    </svg>
  )
}
