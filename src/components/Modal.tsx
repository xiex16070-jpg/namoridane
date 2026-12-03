import { useEffect, useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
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

  const reduced = useReducedMotion()

  return createPortal(
    <motion.div
      className="overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        ref={dialog}
        tabIndex={-1}
        className={`modal${wide ? ' wide' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title && !bare ? titleId : undefined}
        initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: 10 }}
        animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
        transition={reduced ? { duration: 0.14 } : { type: 'spring', duration: 0.34, bounce: 0 }}
      >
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
        <div className="modal-body" data-lenis-prevent>{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </motion.div>
    </motion.div>,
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
  const reduced = useReducedMotion()
  return (
    <div className="toast-stack" aria-live="polite">
      <AnimatePresence mode="popLayout" initial={false}>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            className={`toast ${t.tone}`}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98, transition: { duration: 0.15, ease: 'easeOut' } }}
            transition={reduced ? { duration: 0.14 } : { type: 'spring', duration: 0.3, bounce: 0 }}
            onClick={() => onDismiss(t.id)}
          >
            <Icon name={t.tone === 'error' ? 'info' : 'check'} size={16} />
            {t.text}
          </motion.div>
        ))}
      </AnimatePresence>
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
