import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import { createPortal } from 'react-dom'
import { Icon } from './Icon'

export interface SelectOption<T extends string = string> {
  value: T
  label: string
  group?: string
  disabled?: boolean
}

export interface SelectProps<T extends string = string> {
  value: T
  options: SelectOption<T>[]
  onChange: (value: T) => void
  className?: string
  style?: CSSProperties
  size?: 'default' | 'mini'
  ariaLabel?: string
  title?: string
  placeholder?: string
  disabled?: boolean
}

interface MenuLayout {
  left: number
  top?: number
  bottom?: number
  minWidth: number
  maxWidth: number
  maxHeight: number
  placement: 'bottom' | 'top'
}

const CLOSE_MS = 160

/**
 * 统一自定义下拉选择表：
 * - Portal 渲染到 body，避免被吸顶栏或圆角容器裁切；
 * - 自适应上下翻转与视口边界防溢出；
 * - 支持键盘上下、Home/End、Enter/Space、Esc 与首字母快速定位；
 * - 适配亮/暗双主题毛玻璃弹层与细腻弹簧动效。
 */
export function Select<T extends string = string>({
  value,
  options,
  onChange,
  className,
  style,
  size = 'default',
  ariaLabel,
  title,
  placeholder,
  disabled = false,
}: SelectProps<T>) {
  const [open, setOpen] = useState(false)
  const [closing, setClosing] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [layout, setLayout] = useState<MenuLayout | null>(null)

  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const closeTimerRef = useRef<number | null>(null)
  const typeaheadRef = useRef<{ buffer: string; timer: number | null }>({ buffer: '', timer: null })

  const listId = useId()

  const selectedIndex = useMemo(
    () => options.findIndex((option) => option.value === value),
    [options, value],
  )
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : undefined

  const computeLayout = useCallback((): MenuLayout | null => {
    const trigger = triggerRef.current
    if (!trigger) return null
    const rect = trigger.getBoundingClientRect()
    const margin = 12
    const gap = 6
    const maxAllowed = 284
    const estimated = Math.min(maxAllowed, options.length * 38 + 14)
    const spaceBelow = window.innerHeight - rect.bottom - margin
    const spaceAbove = rect.top - margin
    const openUp = spaceBelow < Math.min(estimated, 200) && spaceAbove > spaceBelow

    const minWidth = Math.max(rect.width, size === 'mini' ? 116 : 156)
    const maxWidth = Math.min(340, window.innerWidth - margin * 2)
    const effectiveWidth = Math.min(minWidth, maxWidth)
    let left = rect.left
    if (left + effectiveWidth > window.innerWidth - margin) {
      left = Math.max(margin, rect.right - effectiveWidth)
    }
    if (left < margin) left = margin

    if (openUp) {
      return {
        left,
        bottom: Math.max(margin, window.innerHeight - rect.top + gap),
        minWidth: effectiveWidth,
        maxWidth,
        maxHeight: Math.max(120, Math.min(maxAllowed, spaceAbove - gap)),
        placement: 'top',
      }
    }
    return {
      left,
      top: Math.max(margin, rect.bottom + gap),
      minWidth: effectiveWidth,
      maxWidth,
      maxHeight: Math.max(120, Math.min(maxAllowed, spaceBelow - gap)),
      placement: 'bottom',
    }
  }, [options.length, size])

  const closeMenu = useCallback((returnFocus = false) => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
    setClosing(true)
    closeTimerRef.current = window.setTimeout(() => {
      setOpen(false)
      setClosing(false)
      closeTimerRef.current = null
    }, CLOSE_MS)
    if (returnFocus) triggerRef.current?.focus()
  }, [])

  const openMenu = useCallback(
    (initialIndex?: number) => {
      if (disabled || !options.length) return
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current)
        closeTimerRef.current = null
      }
      setClosing(false)
      const nextLayout = computeLayout()
      setLayout(nextLayout)
      const fallbackIdx =
        initialIndex !== undefined
          ? initialIndex
          : selectedIndex >= 0
            ? selectedIndex
            : options.findIndex((o) => !o.disabled)
      setActiveIndex(fallbackIdx)
      setOpen(true)
    },
    [computeLayout, disabled, options, selectedIndex],
  )

  useEffect(() => {
    const typeahead = typeaheadRef.current
    return () => {
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current)
      if (typeahead.timer !== null) window.clearTimeout(typeahead.timer)
    }
  }, [])

  // 打开时定位并将当前选中项平滑滚入视口
  useLayoutEffect(() => {
    if (!open || closing) return
    setLayout(computeLayout())
    const menu = menuRef.current
    if (!menu) return
    const target = menu.querySelector<HTMLElement>('[data-selected="true"]') ?? menu.querySelector<HTMLElement>('[data-active="true"]')
    target?.scrollIntoView({ block: 'nearest' })
  }, [open, closing, computeLayout])

  // 监听外部点击、窗口缩放与外层滚动
  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null
      if (!target) return
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) return
      closeMenu(false)
    }
    const onResize = () => setLayout(computeLayout())
    const onScroll = (event: Event) => {
      const target = event.target as Node | null
      if (target && menuRef.current?.contains(target)) return
      setLayout(computeLayout())
    }
    window.addEventListener('pointerdown', onPointerDown, true)
    window.addEventListener('resize', onResize)
    window.addEventListener('scroll', onScroll, true)
    return () => {
      window.removeEventListener('pointerdown', onPointerDown, true)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('scroll', onScroll, true)
    }
  }, [open, closeMenu, computeLayout])

  const stepActive = useCallback(
    (delta: 1 | -1) => {
      if (!options.length) return
      let idx = activeIndex < 0 ? (selectedIndex >= 0 ? selectedIndex : 0) : activeIndex
      for (let i = 0; i < options.length; i++) {
        idx = (idx + delta + options.length) % options.length
        if (!options[idx]?.disabled) {
          setActiveIndex(idx)
          const el = menuRef.current?.querySelector<HTMLElement>(`[data-index="${idx}"]`)
          el?.scrollIntoView({ block: 'nearest' })
          return
        }
      }
    },
    [activeIndex, options, selectedIndex],
  )

  const commitOption = useCallback(
    (option: SelectOption<T>) => {
      if (option.disabled) return
      if (option.value !== value) onChange(option.value)
      closeMenu(true)
    },
    [closeMenu, onChange, value],
  )

  const onKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return
    if (!open || closing) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        openMenu()
      }
      return
    }

    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      closeMenu(true)
    } else if (event.key === 'Tab') {
      closeMenu(false)
    } else if (event.key === 'ArrowDown') {
      event.preventDefault()
      event.stopPropagation()
      stepActive(1)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      event.stopPropagation()
      stepActive(-1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      const first = options.findIndex((o) => !o.disabled)
      if (first >= 0) setActiveIndex(first)
    } else if (event.key === 'End') {
      event.preventDefault()
      for (let i = options.length - 1; i >= 0; i--) {
        if (!options[i]?.disabled) {
          setActiveIndex(i)
          break
        }
      }
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      event.stopPropagation()
      const opt = options[activeIndex]
      if (opt) commitOption(opt)
      else closeMenu(true)
    } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const ta = typeaheadRef.current
      ta.buffer += event.key.toLowerCase()
      if (ta.timer !== null) window.clearTimeout(ta.timer)
      ta.timer = window.setTimeout(() => {
        ta.buffer = ''
        ta.timer = null
      }, 520)
      const hit = options.findIndex(
        (o) => !o.disabled && o.label.toLowerCase().startsWith(ta.buffer),
      )
      if (hit >= 0) {
        setActiveIndex(hit)
        menuRef.current?.querySelector<HTMLElement>(`[data-index="${hit}"]`)?.scrollIntoView({ block: 'nearest' })
      }
    }
  }

  const triggerClasses = [
    'cselect-trigger',
    size === 'mini' ? 'cselect-mini' : '',
    open && !closing ? 'is-open' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open && !closing}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open && activeIndex >= 0 ? `${listId}-opt-${activeIndex}` : undefined}
        aria-label={ariaLabel}
        title={title ?? selectedOption?.label}
        disabled={disabled}
        className={triggerClasses}
        style={style}
        onClick={() => (open && !closing ? closeMenu(false) : openMenu())}
        onKeyDown={onKeyDown}
      >
        <span className={`cselect-value${!selectedOption ? ' is-placeholder' : ''}`}>
          {selectedOption?.label ?? placeholder ?? ''}
        </span>
        <span className="cselect-chevron" aria-hidden="true">
          <Icon name="down" size={size === 'mini' ? 11 : 13} strokeWidth={1.85} />
        </span>
      </button>

      {open &&
        layout &&
        createPortal(
          <div
            ref={menuRef}
            id={listId}
            role="listbox"
            aria-label={ariaLabel ?? title}
            className={`cselect-menu${size === 'mini' ? ' cselect-menu-mini' : ''}`}
            data-placement={layout.placement}
            data-state={closing ? 'closing' : 'open'}
            style={{
              left: layout.left,
              top: layout.top,
              bottom: layout.bottom,
              minWidth: layout.minWidth,
              maxWidth: layout.maxWidth,
              maxHeight: layout.maxHeight,
            }}
          >
            {options.map((option, index) => {
              const isSelected = option.value === value
              const isActive = index === activeIndex
              const showGroup = Boolean(option.group && (index === 0 || options[index - 1]?.group !== option.group))
              return (
                <div key={`${option.value}-${index}`} role="presentation">
                  {showGroup && <div className="cselect-group-label">{option.group}</div>}
                  <button
                    id={`${listId}-opt-${index}`}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    disabled={option.disabled}
                    data-index={index}
                    data-selected={isSelected ? 'true' : undefined}
                    data-active={isActive ? 'true' : undefined}
                    className={`cselect-option${isSelected ? ' is-selected' : ''}${isActive ? ' is-active' : ''}`}
                    onMouseEnter={() => setActiveIndex(index)}
                    onMouseDown={(event) => {
                      // 阻止触发器提前失焦闪烁
                      event.preventDefault()
                    }}
                    onClick={() => commitOption(option)}
                  >
                    <span className="cselect-option-label">{option.label}</span>
                    <span className="cselect-option-check" aria-hidden="true">
                      {isSelected && <Icon name="tick" size={size === 'mini' ? 12 : 14} strokeWidth={2.2} />}
                    </span>
                  </button>
                </div>
              )
            })}
          </div>,
          document.body,
        )}
    </>
  )
}
