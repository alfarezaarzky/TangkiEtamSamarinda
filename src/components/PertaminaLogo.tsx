import type { SVGProps } from 'react'

interface PertaminaLogoProps extends SVGProps<SVGSVGElement> {
  animated?: boolean
}

export function PertaminaLogo({ animated = false, className, ...props }: PertaminaLogoProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
      {...props}
    >
      {/* Tiga bilah energi dinamis (Merah, Hijau, Biru Pertamina) */}
      <path
        d="M8 10h16.5c4.2 0 6.4 2.5 4.8 6.4L26.8 22H8V10Z"
        fill="#E31E24"
        className={animated ? 'logo-ribbon logo-ribbon--red' : undefined}
      />
      <path
        d="M8 25h21.5c3.8 0 5.8 2.3 4.3 5.8L31.4 37H8V25Z"
        fill="#009E49"
        className={animated ? 'logo-ribbon logo-ribbon--green' : undefined}
      />
      <path
        d="M27.5 10h8.5c3 0 4.6 1.9 3.4 4.8L35.2 25H27.5V10Z"
        fill="#0077D4"
        className={animated ? 'logo-ribbon logo-ribbon--blue' : undefined}
      />
    </svg>
  )
}
