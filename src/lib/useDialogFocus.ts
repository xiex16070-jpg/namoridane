import { useEffect, useLayoutEffect, type RefObject } from 'react'

/** Keep the active dialog reachable by keyboard, including dialogs opened over a diary page. */
export function useDialogFocus(dialog: RefObject<HTMLDivElement>, onEscape: () => void) {
  useLayoutEffect(() => {
    const box = dialog.current
    const opener = document.activeElement
    if (!box) return
    if (!box.contains(opener)) box.focus({ preventScroll: true })
    return () => {
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true })
    }
  }, [dialog])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || (event.key !== 'Escape' && event.key !== 'Tab')) return
      const box = dialog.current
      const dialogs = document.querySelectorAll('[role="dialog"][aria-modal="true"]')
      if (!box || dialogs[dialogs.length - 1] !== box) return
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        onEscape()
        return
      }
      const candidates = box.querySelectorAll<HTMLElement>(
        'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]',
      )
      const stops = [...candidates].filter((el) => el.tabIndex >= 0 && el.getClientRects().length > 0)
      const first = stops[0]
      const last = stops[stops.length - 1]
      const focused = document.activeElement
      if (!first || !box.contains(focused) || (event.shiftKey ? focused === first || focused === box : focused === last)) {
        event.preventDefault()
        const next = (event.shiftKey ? last : first) ?? box
        next.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [dialog, onEscape])
}
