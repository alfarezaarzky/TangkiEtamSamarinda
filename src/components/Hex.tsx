import type { CSSProperties, ReactNode } from 'react'

export function HexDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <symbol id="hexS" viewBox="0 0 100 112">
        <path d="M50 5 L93 30 L93 82 L50 107 L7 82 L7 30 Z" fill="#fff" stroke="var(--hexS)" strokeWidth="8" strokeLinejoin="round" />
      </symbol>
    </svg>
  )
}

export function Hex({ w, children }: { w: number; children?: ReactNode }) {
  return (
    <span className="hxw" style={{ '--w': w } as CSSProperties}>
      <svg className="hx" viewBox="0 0 100 112" aria-hidden="true">
        <use href="#hexS" />
      </svg>
      <span className="hxc">{children}</span>
    </span>
  )
}
