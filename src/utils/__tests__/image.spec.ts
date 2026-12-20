import { describe, expect, it } from 'vitest'
import { imageSrcset, imageUrl } from '@/utils/image'

const UNSPLASH = 'https://images.unsplash.com/photo-123'

describe('imageUrl', () => {
  it('asks Unsplash for a resized WebP', () => {
    const url = new URL(imageUrl(UNSPLASH, 400))
    expect(url.searchParams.get('w')).toBe('400')
    expect(url.searchParams.get('fm')).toBe('webp')
    expect(url.searchParams.get('fit')).toBe('max')
  })

  it('replaces a width already in the URL', () => {
    const url = new URL(imageUrl(`${UNSPLASH}?w=1600`, 200))
    expect(url.searchParams.getAll('w')).toEqual(['200'])
  })

  it.each(['https://example.com/a.jpg', '/local.png', 'not a url'])(
    'leaves %s unchanged',
    (src) => {
      expect(imageUrl(src, 400)).toBe(src)
    },
  )
})

describe('imageSrcset', () => {
  it('lists widths up to twice the display width', () => {
    const widths = imageSrcset(UNSPLASH, 400)!
      .split(', ')
      .map((entry) => entry.split(' ')[1])
    expect(widths).toEqual(['200w', '400w', '600w', '800w'])
  })

  it('is undefined for hosts that cannot resize', () => {
    expect(imageSrcset('https://example.com/a.jpg', 400)).toBeUndefined()
  })
})
