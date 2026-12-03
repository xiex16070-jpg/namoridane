import { useEffect, useRef } from 'react'
import { useStore } from '../state/store'
import { mountCaustics, type CausticsController, type CausticsPalette, type CausticsParams } from '../lib/caustics'

const PRESETS: Record<'hero' | 'about', CausticsParams> = {
  hero: {
    scale: 4.5,
    sharpness: 2.5,
    speed: 0.12,
    intensity: 0.54,
    distortion: 0.56,
    depth: 0.48,
    calm: 0.66,
    calmX: 0.28,
    calmY: 0.52,
    seed: 17,
    fps: 42,
  },
  about: {
    scale: 5.1,
    sharpness: 2.2,
    speed: 0.1,
    intensity: 0.48,
    distortion: 0.5,
    depth: 0.44,
    calm: 0.62,
    calmX: 0.26,
    calmY: 0.55,
    seed: 41,
    fps: 36,
  },
}

function readThemePalette(theme: 'light' | 'dark'): CausticsPalette {
  const fallback: CausticsPalette =
    theme === 'dark'
      ? { bg: '#201c1d', ink: '#f5ede9', accent: '#e896a9' }
      : { bg: '#fcf9f5', ink: '#463a37', accent: '#c96c82' }
  if (typeof document === 'undefined') return fallback
  const cs = getComputedStyle(document.documentElement)
  const bg = cs.getPropertyValue('--surface').trim() || cs.getPropertyValue('--bg').trim()
  const ink = cs.getPropertyValue('--ink').trim()
  const accent = cs.getPropertyValue('--accent').trim()
  const isHex = (v: string) => /^#[0-9a-f]{3,6}$/i.test(v)
  return {
    bg: isHex(bg) ? bg : fallback.bg,
    ink: isHex(ink) ? ink : fallback.ink,
    accent: isHex(accent) ? accent : fallback.accent,
  }
}

export function CausticsBackdrop({ variant = 'hero' }: { variant?: 'hero' | 'about' }) {
  const { theme } = useStore()
  const hostRef = useRef<HTMLDivElement>(null)
  const ctrlRef = useRef<CausticsController | null>(null)

  useEffect(() => {
    const el = hostRef.current
    if (!el) return
    const ctrl = mountCaustics(el, readThemePalette(theme), PRESETS[variant])
    ctrlRef.current = ctrl
    return () => {
      ctrl.destroy()
      ctrlRef.current = null
    }
    // 仅在 variant 挂载或切换时重建 WebGL 上下文，主题切换通过 setPalette 实时更新零重建
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant])

  useEffect(() => {
    if (!ctrlRef.current) return
    const id = requestAnimationFrame(() => {
      ctrlRef.current?.setPalette(readThemePalette(theme))
    })
    return () => cancelAnimationFrame(id)
  }, [theme])

  return <div ref={hostRef} className={`caustics-backdrop is-${variant}`} aria-hidden="true" />
}
