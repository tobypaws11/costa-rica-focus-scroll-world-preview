# Homepage film

The homepage hero is `montanoa-descent` alone. The `montanoa-real-*` clips below are kept but not used by the page. All are silent H.264, 24 fps, faststart, and every poster is the first frame of its own clip.

## Opening: `montanoa-descent`

- 0-10 s: generated with Kling 4.5 (Higgsfield) from `montanoa-coffee-hands-start` as first frame and a frame of Montanoa #31 (5.0 s) as last frame.
- The mobile version starts from the same photograph (`montanoa-coffee-hands-start.jpg`, 1000 px wide from x=630), with mirrored edges above and below to reach 9:16.
- 10-13.2 s: real drone footage, Montanoa #31 from 5.03 s, continuing from that exact frame.
- A warm grade ramps in from 7.6 to 9.4 s. Desktop 1600x900, GOP 8, CRF 27; mobile 720x1280, GOP 6, CRF 28.
- `-landing.webp` is the last frame, shown when the video cannot play.
- `src/ridges.js` holds the skyline traced from these files. Trace it again if the film changes.

## Farm clips (not in use)

| File | Source clip | Seconds | Desktop CRF | Mobile CRF |
|---|---|---|---|---|
| `hands` (not in use) | Montanoa #40 | 0-4.2 (desktop crop 1548x870 at 0,96) | 24 | 26 |
| `hillside` | Montanoa #9 | 8-26, played at 2.5x, warm grade; mobile crop x=860 | 32 | 33 |
| `rows` (not in use) | Montanoa #25 | 1.5-6.5 | 28 | 30 |
| `basket` | Montanoa #69; mobile uses #68, 5.5-7.7, crop 562x1000 at 672,50 | 0-4.5 | 28 | 28 |
| `bloom` | CAFFI 12 | 0-4 | 24 | 26 |
| `window` | Montanoa #27 | 2-16 | 28 | 30 |

Desktop is 1280x720 with a keyframe every 8 frames; mobile is 540x960 with one every 4.

# Retired: Veo clip handoff

The generated clips below are no longer used by the page. They are kept for reference.

This folder receives the approved Google Flow exports.

The approved three-chapter continuous-forward sequence is:

1. `montanoa-into-farm-scrub.mp4`
2. `montanoa-farm-to-craft-scrub.mp4`
3. `montanoa-craft-to-stay-scrub.mp4`

Each desktop clip has a `-mobile.mp4` sibling. Desktop keeps the native 1280×720 Veo frame, H.264, CRF 20 and GOP 8. Mobile uses 960×540, CRF 23 and GOP 4. All website files strip audio and use `+faststart`.

Chapter 2 starts on the exact final frame of Chapter 1; Chapter 3 starts on the exact final frame of Chapter 2. The paired PNG posters preserve those seams while each video loads.

The current opening mobile web rendition is `montanoa-into-farm-mobile-framed.mp4` (540×960, 24 fps, H.264 CRF 25, GOP 4, silent, faststart). It starts with the hands centered, easing from a 77% horizontal crop to the original 50% center crop over three seconds; the remaining forest frames retain the existing chapter handoff. Its matching first-frame WebP is `montanoa-into-farm-mobile-poster.webp`. The previous rendition is preserved for comparison.

# Stills taken from the family's clips

Eleven photographs in `assets/original` are single frames of the real footage, 1920x1080, not retouched:

| Still | Source clip |
|---|---|
| `farm-basket` | Montanoa #69, 8.4 s |
| `farm-drying` | Montanoa #36, 4.1 s |
| `farm-hulled` | Montanoa #46, 2.7 s |
| `farm-showing` | Montanoa #45, 27.0 s |
| `farm-hillside` | Montanoa #9, 4.1 s |
| `farm-spreading` | Montanoa #41, 1.1 s |
| `visit-sunset` | Montanoa #26, 10.8 s |
| `home-dusk` | Montanoa #78, 7.4 s |
| `stay-reading` | Montanoa #77, 8.1 s |
| `kaffi-table` | CAFFI 9, 6.1 s |
| `kaffi-brew` | CAFFI 10, 2.1 s |
