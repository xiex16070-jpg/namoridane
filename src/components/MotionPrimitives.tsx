import type { ReactNode } from 'react'

/** Keep the control in place while its symbol changes. CSS honors reduced motion. */
export function IconSwap({ iconKey, children }: { iconKey: string; children: ReactNode }) {
  return (
    <span className="icon-swap-box">
      <span key={iconKey} className="ink-icon-change">{children}</span>
    </span>
  )
}
