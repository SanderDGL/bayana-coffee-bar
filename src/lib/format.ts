// Small helpers that turn stored values into the words users read. Every page uses these, so a price
// or a time looks the same everywhere on the site (and you change the format here, once).
import type { Media } from '@/payload-types'

/** 15 -> "EUR 15". */
export function formatPrice(euros: number): string {
  return `EUR ${euros}`
}

/** The stored level ("beginner") as users read it ("Beginner"). */
export function levelLabel(level: string): string {
  return level.charAt(0).toUpperCase() + level.slice(1)
}

/**
 * An image record from the media library, ready for next/image: its address, its description (alt)
 * and its size. Returns null when there is no image, or it was only stored as a number (depth 0).
 */
export function imageFrom(media: number | Media | null | undefined) {
  if (!media || typeof media !== 'object' || !media.url) return null
  return { src: media.url, alt: media.alt, width: media.width ?? 1200, height: media.height ?? 800 }
}
