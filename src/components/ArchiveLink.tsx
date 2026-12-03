import type { ComponentProps } from 'react'
import { navigate, siteHref } from '../lib/router'
import { prefetchRoute } from '../lib/prefetch'

type ArchiveLinkProps = Omit<ComponentProps<'a'>, 'href'> & { to: string }

/** Public URLs stay shareable and modifier-click keeps the browser's normal behavior. */
export function ArchiveLink({ to, onClick, children, ...rest }: ArchiveLinkProps) {
  return (
    <a {...rest} href={siteHref(to)}
      onPointerEnter={() => prefetchRoute(to)}
      onFocus={() => prefetchRoute(to)}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        navigate(to)
      }}>
      {children}
    </a>
  )
}
