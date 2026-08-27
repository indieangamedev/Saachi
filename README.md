# 🎉 Saachi's Birthday Headquarters 🎂

An intentionally, unapologetically cringe birthday website. Frontend-only, React + Vite, no backend.

## Quick start

```bash
npm install
npm run dev
```

Then open the printed local URL. To simulate different behavior, see "Testing other dates" below.

## Add Saachi's real photos

Drop any number of images into:

```
src/assets/saachi/
```

Supported formats: `.jpg`, `.jpeg`, `.png`, `.webp`, `.gif` (any case). No need to register
filenames anywhere — `import.meta.glob()` in `src/utils/images.js` picks them all up
automatically on the next build/refresh.

Six placeholder images (`placeholder1.png` ... `placeholder6.png`) are included so the site
works out of the box. **Delete them and drop in real photos of Saachi** before sharing the link.

## Add the sounds

Two optional sound files, both in `src/assets/`:

```
src/assets/party-popper.mp3   <- plays when the page loads, and again when the gift opens
src/assets/happy-happy.mp3    <- loops once the full celebration (gift -> reveal -> message)
                                  has finished, only on 28 August
```

If either file isn't there yet, the app just skips it — nothing breaks. If `party-popper.mp3`
is there, the app tries to autoplay it on load; if the browser blocks autoplay, a big
"CLICK TO START THE PARTY 🎉" button appears instead, and clicking it plays the sound and
starts the celebration.

## How the birthday logic works

- Everything is calculated in **IST (Asia/Kolkata, UTC+5:30)**, regardless of the visitor's
  own timezone — see `src/utils/istDate.js`. It never touches local-timezone getters like
  `Date.getDate()`.
- On **28 August** (IST), the site automatically shows the gift box → photo reveal → birthday
  message sequence, with confetti, sparkles, and gratuitous animation.
- On any other day, it shows a calendar-accurate countdown (months/days/hours/minutes/seconds/
  milliseconds) to the next 28 August — correctly handling different month lengths and leap
  years by walking real calendar months rather than dividing by an approximate
  milliseconds-per-month constant.
- The countdown checks the clock every second and will **flip into the celebration
  automatically at midnight IST**, no refresh needed.
- Saachi's age is calculated dynamically from her date of birth (28 August 2010) — never
  hardcoded.

## Testing other dates

Since the app always checks the real current time, the easiest way to preview the "not her
birthday" countdown screen locally is to temporarily change `SAACHI_BIRTH_MONTH` /
`SAACHI_BIRTH_DATE` in `src/utils/istDate.js` to a date that isn't today, run `npm run dev`,
check it looks right, then change it back to August 28th before deploying.

## Deploying

This is a static site. After `npm run build`, upload the contents of `dist/` to any static
host (Netlify, Vercel, GitHub Pages, Cloudflare Pages, etc.) — no backend or database required.

## Project structure

```
src/
  assets/
    saachi/            <- drop Saachi's photos here
    party-popper.mp3   <- optional celebration sound
  components/
    BirthdayApp.jsx        orchestrates everything (countdown vs. celebration)
    BackgroundGallery.jsx  tiled random-photo background
    Countdown.jsx           calendar-accurate countdown screen
    GiftBox.jsx              the clickable animated gift
    ImageReveal.jsx          dramatic photo reveal after the gift opens
    BirthdayMessage.jsx      the cringe grand finale
    Confetti.jsx             confetti burst layer
    BreakingNewsBanner.jsx   the "🚨 BREAKING NEWS 🚨" ticker
  utils/
    istDate.js          IST-aware birthday/age/countdown math
    images.js           import.meta.glob-based image (and audio) discovery
```
