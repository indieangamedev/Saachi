// ---------------------------------------------------------------------------
// Automatic image discovery.
//
// Drop any number of images into src/assets/saachi/ (.jpg, .jpeg, .png,
// .webp, .gif — any case) and they are automatically picked up here via
// Vite's import.meta.glob. Nothing needs to be registered manually anywhere.
// ---------------------------------------------------------------------------

const modules = import.meta.glob(
  '/src/assets/saachi/*.{jpg,JPG,jpeg,JPEG,png,PNG,webp,WEBP,gif,GIF}',
  { eager: true, import: 'default' }
);

// Sort by path so the order is at least stable within a single build,
// even though *which tile/slot* gets which image is randomized elsewhere.
export const SAACHI_IMAGES = Object.keys(modules)
  .sort()
  .map((key) => modules[key]);

export const HAS_IMAGES = SAACHI_IMAGES.length > 0;

/** Pick a uniformly random image from the pool. */
export function getRandomImage() {
  if (SAACHI_IMAGES.length === 0) return null;
  const i = Math.floor(Math.random() * SAACHI_IMAGES.length);
  return SAACHI_IMAGES[i];
}

/**
 * Pick a random image, trying to avoid repeating `avoid` immediately when
 * there's more than one image available.
 */
export function getRandomImageAvoiding(avoid) {
  if (SAACHI_IMAGES.length === 0) return null;
  if (SAACHI_IMAGES.length === 1) return SAACHI_IMAGES[0];

  let pick = getRandomImage();
  let attempts = 0;
  while (pick === avoid && attempts < 10) {
    pick = getRandomImage();
    attempts += 1;
  }
  return pick;
}

/** Build an array of `count` random images (for tiled backgrounds etc). */
export function getRandomImagePool(count) {
  if (SAACHI_IMAGES.length === 0) return [];
  const out = [];
  for (let i = 0; i < count; i += 1) {
    out.push(getRandomImage());
  }
  return out;
}

// Optional celebration sound effects. If a file hasn't been added yet, its
// glob resolves to an empty object and the export stays null — the rest of
// the app must keep working fine without it.

// Played on page load (once autoplay/user-interaction allows it) and again
// each time the gift box is opened.
const popperModules = import.meta.glob('/src/assets/party-popper.mp3', {
  eager: true,
  import: 'default',
});
export const POPPER_SOUND_SRC = Object.values(popperModules)[0] || null;

// Played on loop once the full celebration sequence (gift -> reveal ->
// message) has finished playing out, only on Saachi's actual birthday.
const happyModules = import.meta.glob('/src/assets/happy-happy.mp3', {
  eager: true,
  import: 'default',
});
export const HAPPY_SOUND_SRC = Object.values(happyModules)[0] || null;
