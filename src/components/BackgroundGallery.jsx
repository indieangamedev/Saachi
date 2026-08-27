import { useMemo } from 'react'
import { SAACHI_IMAGES, HAS_IMAGES, getRandomImage } from '../utils/images'

/**
 * Fills the entire viewport with a grid of tiles, each showing a randomly
 * chosen Saachi photo. Re-randomized once per page load (via useMemo with no
 * deps), per the brief ("every page load can produce a different
 * arrangement").
 */
export default function BackgroundGallery() {
  const { cols, tiles } = useMemo(() => {
    // Pick a tile grid dense enough to feel "covered in photos" without
    // generating an absurd number of DOM nodes.
    const cols = typeof window !== 'undefined' && window.innerWidth < 600 ? 4 : 7
    const viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 1200
    const viewportHeight = typeof window !== 'undefined' ? window.innerHeight : 800
    // Tiles are square (1:1), so each tile's height equals a column's width.
    // Work out how many rows of that height are needed to cover the full
    // viewport height (plus one extra row as a buffer so there's never a gap
    // at the bottom), rather than guessing a row count independently of
    // column width.
    const tileSize = viewportWidth / cols
    const rows = Math.ceil(viewportHeight / tileSize) + 1
    const count = cols * rows
    const tiles = Array.from({ length: count }, () => getRandomImage())
    return { cols, tiles }
  }, [])

  if (!HAS_IMAGES) {
    return (
      <>
        <div
          className="bg-gallery"
          style={{ '--bg-cols': 4, background: 'linear-gradient(135deg, #ff2fb0, #6ec6ff)' }}
        />
        <div className="bg-overlay" />
      </>
    )
  }

  return (
    <>
      <div
        className="bg-gallery"
        style={{ '--bg-cols': cols }}
      >
        {tiles.map((src, i) => (
          <div
            key={i}
            className="bg-tile"
            style={{
              backgroundImage: `url(${src})`,
              '--tile-delay': `${(i % 6) * 0.4}s`,
            }}
          />
        ))}
      </div>
      <div className="bg-overlay" />
      {SAACHI_IMAGES.length < 3 && (
        <div className="bg-fallback-note">
          Add more photos to src/assets/saachi/ for a fuller background ({SAACHI_IMAGES.length} found)
        </div>
      )}
    </>
  )
}
