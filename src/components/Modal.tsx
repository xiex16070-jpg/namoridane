import { useEffect, useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from './Icon'
import { useI18n } from '../i18n'

export function Modal({
  title,
  subtitle,
  onClose,
  children,
  footer,
  wide,
  bare,
}: {
  title?: string
  subtitle?: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
  wide?: boolean
  bare?: boolean
}) {
  const { t } = useI18n()
  const dialog = useRef<HTMLDivElement>(null)
  const titleId = useId()
  useEffect(() => {
    const box = dialog.current
    const opener = document.activeElement
    if (!box) return
    if (!box.contains(opener)) box.focus({ preventScroll: true })
    return () => {
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true })
    }
  }, [])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const box = dialog.current
      if (!box || (e.key !== 'Escape' && e.key !== 'Tab')) return
      const openDialogs = document.querySelectorAll('.modal[role="dialog"]')
      if (openDialogs[openDialogs.length - 1] !== box) return
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
      }
      if (e.key !== 'Tab') return
      const stops = Array.from(box.querySelectorAll<HTMLElement>(
        'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]',
      )).filter((el) => el.tabIndex >= 0 && el.getClientRects().length > 0)
      const start = stops[0]
      const end = stops[stops.length - 1]
      const focused = document.activeElement
      if (!start || !box.contains(focused) || (e.shiftKey ? focused === start || focused === box : focused === end)) {
        e.preventDefault()
        const target = (e.shiftKey ? end : start) ?? box
        target.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return createPortal(
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={dialog} tabIndex={-1} className={`modal${wide ? ' wide' : ''}`} role="dialog" aria-modal="true" aria-labelledby={title && !bare ? titleId : undefined}>
        {!bare && (
          <div className="modal-head">
            <div>
              {title && <h3 id={titleId}>{title}</h3>}
              {subtitle && <div className="page-sub">{subtitle}</div>}
            </div>
            <button className="icon-btn close-icon-btn" onClick={onClose} aria-label={t('shell.modal.close')}>
              <Icon name="close" size={16} />
            </button>
          </div>
        )}
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

export function Toasts({
  toasts,
  onDismiss,
}: {
  toasts: { id: string; text: string; tone: string }[]
  onDismiss: (id: string) => void
}) {
  if (!toasts.length) return null
  return (
    <div className="toast-stack">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.tone}`} onClick={() => onDismiss(t.id)}>
          <Icon name={t.tone === 'error' ? 'info' : 'check'} size={16} />
          {t.text}
        </div>
      ))}
    </div>
  )
}

export function Empty({ icon = 'image', title, hint, action }: { icon?: string; title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className="empty">
      <div className="empty-icon">
        <Icon name={icon} size={24} />
      </div>
      <div className="empty-title">{title}</div>
      {hint && <div style={{ maxWidth: 420 }}>{hint}</div>}
      {action}
    </div>
  )
}
