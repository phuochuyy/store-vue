/** Widths offered to the browser in `srcset`. */
export const IMAGE_WIDTHS = [200, 400, 600, 800, 1200] as const

/** Image CDNs that resize on the fly from URL parameters. Add yours here. */
function isResizable(url: URL): boolean {
  return url.hostname === 'images.unsplash.com'
}

function parse(src: string): URL | undefined {
  try {
    return new URL(src)
  } catch {
    return undefined
  }
}

/** The URL of `src` resized to `width` and served as WebP; other URLs are returned as is. */
export function imageUrl(src: string, width: number): string {
  const url = parse(src)
  if (!url || !isResizable(url)) return src
  url.searchParams.set('w', String(width))
  url.searchParams.set('fm', 'webp')
  url.searchParams.set('fit', 'max')
  url.searchParams.set('q', '75')
  return url.href
}

/**
 * A `srcset` with widths up to twice `width` (for high-density screens),
 * or undefined when the image host cannot resize.
 */
export function imageSrcset(src: string, width: number): string | undefined {
  const url = parse(src)
  if (!url || !isResizable(url)) return undefined
  return IMAGE_WIDTHS.filter((w) => w <= width * 2)
    .map((w) => `${imageUrl(src, w)} ${w}w`)
    .join(', ')
}
