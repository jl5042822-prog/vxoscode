const WIDTHS = [400, 800, 1200]

function cdnUrl(src: string, width: number) {
  return `/.netlify/images?url=${encodeURIComponent(src)}&w=${width}&fm=avif&q=80`
}

export default function OptimizedImage({
  src,
  alt,
  width = 800,
  height = 600,
  priority = false,
  className,
}: {
  src: string
  alt: string
  width?: number
  height?: number
  priority?: boolean
  className?: string
}) {
  return (
    <img
      src={cdnUrl(src, width)}
      srcSet={WIDTHS.map((w) => `${cdnUrl(src, w)} ${w}w`).join(', ')}
      sizes="(max-width: 800px) 100vw, 800px"
      alt={alt}
      width={width}
      height={height}
      loading={priority ? undefined : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      className={className}
    />
  )
}
