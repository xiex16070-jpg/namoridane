import { useEffect } from 'react'
import Lenis from 'lenis'

/**
 * 轻量惯性平滑滚动器（基于 Lenis）：
 * - 仅在桌面精细滚轮且用户未开启「减弱动态效果」时启用；
 * - 翻阅模式、弹窗与详情浮层打开时自动暂停，带 data-lenis-prevent 的内部滚动区域保持原生滚动。
 */
export function SmoothScroll({ disabled = false }: { disabled?: boolean }) {
  useEffect(() => {
    if (disabled) return
    if (typeof window === 'undefined') return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    if (window.matchMedia?.('(pointer: coarse)').matches) return

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      syncTouch: false,
      prevent: (node) => Boolean(node.closest('[data-lenis-prevent], .modal, .detail-overlay, .reader, .cselect-menu, .search-dropdown')),
    })

    let rafId = 0
    const raf = (time: number) => {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }
    rafId = requestAnimationFrame(raf)

    return () => {
      cancelAnimationFrame(rafId)
      lenis.destroy()
    }
  }, [disabled])

  return null
}
