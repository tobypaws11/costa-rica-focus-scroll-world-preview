---
name: Montanoa — The Living Coffee Lens
description: A cinematic field journal that carries visitors from coffee cherry to Monteverde farm.
---

# Design System: Montanoa — The Living Coffee Lens

## Overview

**Creative North Star: "The Living Coffee Lens"**

The interface feels like documentary footage observed through a precise field camera: expansive photographic space, restrained information at the frame edges, and moments of near-black quiet that let the farm's light become the dominant material. It refuses both the category-standard café menu and the soft beige coffee editorial.

The reusable signature is a pair of fine sight lines and a thin gold progress line that measure progress through the landscape without turning the experience into a dashboard. Motion is one scroll-driven film: a single descent, then four cuts; interface elements settle and release around it rather than arriving as repeated effects.

**Key Characteristics:**

- Full-bleed, center-safe documentary imagery.
- Near-black volcanic surfaces with leaf, cherry, and golden-bean color roles.
- High-contrast editorial serif statements paired with calm humanist body copy.
- Hairline sight marks, clipped corners, and transparent controls instead of rounded cards.
- One authored scroll journey with ordinary document flow as its fallback.

## Colors

Use a full palette derived from the farm at dawn: volcanic black for the camera frame, cloud white for reading, leaf green for living systems, coffee-cherry wine for emphasis, and golden bean for decisive actions.

**The Living Color Rule.** Saturated color appears only where it names a real material, chapter, or action; never scatter accent color as decoration. Each story beat carries one accent (gold for the bean and the Academy, leaf for the forest, harvest for the cherry, sun for the stay) and that accent follows the beat into its rail mark, tags and link.

Reading surfaces use **cloud paper** (`--surface-paper: #e5e6dd`), a cool mist tone, never café beige. Browser surfaces are themed from the palette: gold text selection, gold caret and accent color, a thin volcanic scrollbar, tabular numerals for schedules and times.

## Typography

Display typography uses self-hosted Newsreader for a refined editorial voice that still feels organic and grounded. Body, navigation, labels, and controls use self-hosted Manrope for quiet clarity and strong Spanish and English support. The Montanoa wordmark stays in the restrained sans-serif role so the serif never competes with the brand name.

Display lines are short, sentence-cased or deliberately uppercase, and never exceed 6rem. Body copy stays between 55 and 72 characters per line. Labels use the body family at a smaller size rather than dressing the interface in monospace.

**The One Breath Rule.** A chapter headline must be readable in one breath and may not compete with more than one supporting sentence.

Each story section on a content page opens with a Newsreader initial (`initial-letter: 3`, float fallback), the one field-journal ornament the type system allows. No eyebrow labels above headings.

## Layout

The primary experience is a viewport-height sticky stage inside normal document flow. Text occupies edge-safe zones while the center remains available to the photographic subject and mobile crop. Desktop uses an asymmetric frame with navigation high left, story copy low left, and the chapter rail on the right. Mobile collapses these into a top brand strip, bottom copy sheet, and compact progress marks inside safe-area insets.

Sections after the cinematic sequence alternate broad photographic fields with concise text passages. Spacing is generous between chapters and tight within each copy cluster. The footer remains reachable and releases cleanly from the sticky stage.

## Motion

**Rack focus** is the single entrance: blur resolves to sharp while the element rises a fraction of an em (`--ease-focus`). Headlines rack in word by word (`FocusWords`), supporting copy follows a beat later. It is used for story beats, content-page heroes, the mobile menu and the lightbox — never as a generic scroll-reveal on every section. Content is visible without JavaScript; every entrance is CSS and is removed under reduced motion.

The homepage hero is **one unbroken descent**: the hands photograph, a fall into a single cherry, its ridges becoming mountains at night, sunrise, and a landing on real drone footage where the name rises behind the traced skyline (`src/ridges.js`). It ends on that frame, with "Plan a visit" and the farm story, and the page moves straight on to the family. There are no later film chapters and no side rail. The film glides to the scroll position in about a tenth of a second and rests exactly there. Words inside it are tied to the frame on screen through `--film`. The opening headline is readable in the first painted frame.

Other authored moments: the origin statement **inks in** word by word as it is read (`--ink`), beside William Leitón's portrait; pathway cards fall into shade as the next card covers them; large photographs drift slightly with scroll where `animation-timeline: view()` exists; pages cross-dissolve through the View Transitions API. The header floats over imagery, turns solid once the photograph beneath it has passed, hides while reading downward (on the homepage, as soon as the film starts to leave) and returns on any upward scroll.

### One centrepiece per page

Each content page owns one interactive moment built from its own documented content (`src/features/`), never a shared effect repeated:

- **Farm — History in type** (`FarmTimeline`): five marks (1918, 1993, Pasture, Windbreaks, Today) set large in Newsreader with short captions and the documented paragraphs; the entry being read holds full ink while the others recede, in ordinary scroll (nothing pins). William Leitón's portrait sits in the Windbreaks entry. Also a ×2.2 loupe on field-atlas photographs (mouse only) and the schedule's **today** row in San Luis time.
- **Coffee — From seed to cup** (`SeedToCup`): the farm's own photographs in order (blossom, green fruit, harvest, green coffee, roast, cupping, aroma, the cup) travelled sideways while the page scrolls down; the centred frame holds full focus and a gold thread with eight stops jumps between stages. The pinned stage uses `overflow: clip` and a `minmax(0, 1fr)` column so focus never scrolls it sideways. Without motion it is a native horizontal scroller with snap points.
- **Coffee — Trace thread** (`TraceThread`): a gold thread draws through the six traceability factors as they are read; lots filter by drying process with a scoped view transition.
- **Academy — Lens pull-back** (`LensOpening`): the hero photograph of a lesson clips down into a framed print while the hero copy racks out, a giant decorative word ("question", aria-hidden, the one sanctioned exception to the 6rem display cap) surfaces behind it, three coffee photographs drift past at different speeds, and "Every answer should lead to a better question." racks in word by word; the philosophy paragraphs follow in the same dark field. Without motion it is an ordinary hero followed by the text on paper.
- **Academy — Course stack** (`CourseStack`): the three ICAFE-certified courses as full-bleed photograph cards that pin with CSS `position: sticky` and slide over one another; script only adds depth (buried cards scale back and fall into shade). Each card: "Module 0N · 20 hours · ICAFE-certified", the course name, and a pre-written WhatsApp "Request dates".
- **Academy — Workshop index** (`WorkshopIndex`): titles beside one sticky photograph that racks focus to the pointed or centred workshop; course and workshop links pre-write their WhatsApp question.
- **Stay — Window pan** (`WindowPan`): the panorama pans across the view as you scroll, then fades to the sunset.
- **Story — Career path** (`CareerPath`): Wilfredy's listed training and competition roles stacked by year; marks open their full entry, filters separate training from judging and coaching.
- **Composer** (`VisitComposer`): the closing action on Farm, Academy, Stay and Visit. It writes the visitor's first message from their choices and opens it in WhatsApp or email; nothing is booked until the family replies.

Feature stylesheets load after `styles.css` (see `main.jsx`) so they refine the base system.

## Elevation & Depth

Depth comes from photography, tonal overlays, and occlusion rather than cards or floating glass panels. Text receives a localized directional scrim only where footage would compromise contrast. Controls remain flat and gain a small physical offset on interaction.

**The Lens Before Layer Rule.** Add contrast by grading the image behind content before adding a new container. The lens itself — a soft optical falloff plus static film grain (`--grain`) — sits over footage and hero photographs, never over words.

## Shapes

Frames use squared or lightly clipped corners, fine one-pixel lines, and occasional right-angle sight marks. Pills are reserved for compact tags or language controls. Large content containers are not rounded cards.

## Do's and Don'ts

### Do:

- **Do** keep the primary subject centered with generous headroom for portrait cropping.
- **Do** place the Montanoa name, logo, and copy in semantic React layers.
- **Do** use filmed footage of the farm, and let the hero end on the valley.
- **Do** keep a poster visible until video has painted a real frame.

- **Do** let galleries open in the lightbox (native `<dialog>`, arrows, swipe, focus returned) and keep grid order equal to reading order.
- **Do** keep the farm clock honest: local San Luis time plus the published visit hours for that day, rendered only after hydration.

### Don't:

- **Don't** bake the Montanoa logo, captions, or interface text into footage, and don't add generated shots beyond the opening flight.
- **Don't** use generic coffee-shop icons, beige card grids, fake reviews, or resort-language claims.
- **Don't** dissolve between clips; cut.
- **Don't** require video or precise scrolling to understand the offer or reach the calls to action.
