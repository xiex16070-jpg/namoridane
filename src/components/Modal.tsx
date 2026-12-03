import { useCallback, useEffect, useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from './Icon'
import { useI18n } from '../i18n'
import { useDialogFocus } from '../lib/useDialogFocus'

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
  const exitAnimation = useRef<Animation | null>(null)
  const titleId = useId()
  const dismiss = useCallback(() => {
    const box = dialog.current
    if (exitAnimation.current) return
    if (!box?.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onClose()
      return
    }
    const animation = box.animate(
      [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(6px)' }],
      { duration: 120, easing: 'ease-in', fill: 'forwards' },
    )
    exitAnimation.current = animation
    animation.onfinish = () => {
      animation.cancel()
      exitAnimation.current = null
      onClose()
    }
  }, [onClose])
  useDialogFocus(dialog, dismiss)
  useEffect(() => () => exitAnimation.current?.cancel(), [])

  return createPortal(
    <div
      className="overlay"
      onMouseDown={(e) => e.target === e.currentTarget && dismiss()}
    >
      <div
        ref={dialog}
        tabIndex={-1}
        className={`modal${wide ? ' wide' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title && !bare ? titleId : undefined}
      >
        {!bare && (
          <div className="modal-head">
            <div>
              {title && <h3 id={titleId}>{title}</h3>}
              {subtitle && <div className="page-sub">{subtitle}</div>}
            </div>
            <button className="icon-btn close-icon-btn" onClick={dismiss} aria-label={t('shell.modal.close')}>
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
  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((t) => (
        <button
          type="button"
          key={t.id}
          className={`toast ${t.tone}`}
          onClick={() => onDismiss(t.id)}
        >
          <Icon name={t.tone === 'error' ? 'info' : 'check'} size={16} />
          {t.text}
        </button>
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
