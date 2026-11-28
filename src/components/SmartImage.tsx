import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'

export interface SmartImageProps {
  src: string
  fallbackSrc?: string | null
  alt: string
  className?: string
  imgClassName?: string
  style?: CSSProperties
  imgStyle?: CSSProperties
  eager?: boolean
  maxRetries?: number
  onReady?: () => void
}

/**
 * 强韧图片加载组件：
 * - 同步检测浏览器内存缓存（img.complete），彻底避免首屏/翻页时长期停在透明或纯色底；
 * - 加载中显示柔和暖纸骨架微光而非刺眼纯色块；
 * - 遇到 GitHub Pages / 网络并发丢包时自动带退避重试（最多 2 次），仍失败则降级到 fallbackSrc。
 */
export function SmartImage(props: SmartImageProps) {
  return <ImageRequest key={JSON.stringify([props.src, props.fallbackSrc])} {...props} />
}

function ImageRequest({
  src,
  fallbackSrc,
  alt,
  className,
  imgClassName,
  style,
  imgStyle,
  eager = false,
  maxRetries = 2,
  onReady,
}: SmartImageProps) {
  const [attempt, setAttempt] = useState(0)
  const [useFallback, setUseFallback] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const imgRef = useRef<HTMLImageElement>(null)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  const activeBase = useFallback && fallbackSrc ? fallbackSrc : src
  const activeSrc =
    attempt > 0
      ? `${activeBase}${activeBase.includes('?') ? '&' : '?'}r=${attempt}`
      : activeBase

  // 同步检查缓存命中：避免已缓存图片因 onLoad 不重复触发而停留在 opacity: 0
  useLayoutEffect(() => {
    const img = imgRef.current
    if (img && img.complete && img.naturalWidth > 0) {
      setLoaded(true)
      onReady?.()
    }
  }, [activeSrc, onReady])

  const handleLoad = () => {
    setLoaded(true)
    setFailed(false)
    onReady?.()
  }

  const handleError = () => {
    if (attempt < maxRetries) {
      const delay = 450 * (attempt + 1)
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
      timerRef.current = window.setTimeout(() => {
        setAttempt((n) => n + 1)
      }, delay)
      return
    }
    if (!useFallback && fallbackSrc && fallbackSrc !== src) {
      setUseFallback(true)
      setAttempt(0)
      return
    }
    setFailed(true)
    setLoaded(true)
  }

  return (
    <span className={`smart-img${loaded ? ' is-loaded' : ''}${failed ? ' is-failed' : ''}${className ? ` ${className}` : ''}`} style={style}>
      {!loaded && <span className="smart-img-skeleton" aria-hidden="true" />}
      <img
        ref={imgRef}
        src={activeSrc}
        alt={alt}
        className={imgClassName}
        style={imgStyle}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={handleLoad}
        onError={handleError}
      />
    </span>
  )
}
