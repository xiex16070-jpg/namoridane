import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

/** Jakub 规范：精确图标交叉淡入（scale 0.25->1, opacity 0->1, blur 4px->0，无回弹 0.3s 弹簧） */
export function IconSwap({
  iconKey,
  children,
}: {
  iconKey: string
  children: ReactNode
}) {
  const reduced = useReducedMotion()
  return (
    <span className="icon-swap-box">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={iconKey}
          className="icon-swap-layer"
          initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.25, filter: 'blur(4px)' }}
          animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, filter: 'blur(0px)' }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.25, filter: 'blur(4px)' }}
          transition={
            reduced
              ? { duration: 0.14, ease: 'easeOut' }
              : { type: 'spring', duration: 0.3, bounce: 0 }
          }
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

/** Taste Skill counter-rolls 风格等宽滚动数字：首屏仅执行一次，减弱动态时直接显示终值 */
export function RollNumber({ value }: { value: string }) {
  const reduced = useReducedMotion()
  const numeric = /^\d+$/.test(value) ? Number(value) : null
  const [display, setDisplay] = useState<string>(value)
  const animatedRef = useRef<string | null>(null)

  useEffect(() => {
    if (numeric === null || reduced || numeric <= 0) {
      setDisplay(value)
      return
    }
    if (animatedRef.current === value) {
      setDisplay(value)
      return
    }
    animatedRef.current = value
    const duration = 760
    const start = performance.now()
    const from = Math.max(0, Math.floor(numeric * 0.72))
    let rafId = 0

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      const current = Math.round(from + (numeric - from) * eased)
      setDisplay(String(current))
      if (progress < 1) {
        rafId = requestAnimationFrame(step)
      } else {
        setDisplay(value)
      }
    }

    rafId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafId)
  }, [numeric, reduced, value])

  return <>{display}</>
}

/** 首屏语义分块编排（Jakub 100ms 错峰 + 12px 缓入，减弱动态直接呈现） */
export function HeroReveal({
  delay = 0,
  className,
  children,
}: {
  delay?: number
  className?: string
  children: ReactNode
}) {
  const reduced = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        reduced
          ? { duration: 0 }
          : { duration: 0.42, delay, ease: [0.22, 1, 0.36, 1] }
      }
    >
      {children}
    </motion.div>
  )
}
