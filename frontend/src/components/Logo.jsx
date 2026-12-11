// Logo: four rising gold bars + name. size: "sm" | "lg"
import './Logo.css'

function LogoMark({ className = '' }) {
  return (
    <svg className={`logo-mark ${className}`} viewBox="0 0 40 32" aria-hidden="true">
      {/* Solid fills: a shared gradient breaks when one logo copy is display:none */}
      <rect x="2" y="19" width="6" height="11" rx="1" fill="#b98d48" />
      <rect x="11" y="14" width="6" height="16" rx="1" fill="#cfa660" />
      <rect x="20" y="9" width="6" height="21" rx="1" fill="#e2bf7c" />
      <rect x="29" y="2" width="6" height="28" rx="1" fill="#f0d9a6" />
    </svg>
  )
}

export default function Logo({ size = 'sm', tagline = false }) {
  return (
    <div className={`logo logo-${size}`}>
      <LogoMark />
      <span className="logo-name">CashFlow</span>
      {tagline && <span className="logo-tagline eyebrow">Personal finance manager</span>}
    </div>
  )
}
