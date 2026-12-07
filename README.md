# Experiments — KRYAN

A lab repo. Every experiment lives in its own folder as a ready-to-open build
(GitHub Pages serves them), with its source kept under [`source/`](source/).

| Experiment | Live | What it is |
|---|---|---|
| Sphere Gallery | [Open](sphere-gallery/) | MotionSites-inspired portfolio: chrome sphere hero, the sphere exploded into a draggable 3D sphere of project tiles. React + Three.js (R3F) + Framer Motion. |
| Vante Ribbon Hero | [Open](vante-ribbon-hero/) | MotionSites "Video Ribbon" hero: a travelling 3D ribbon of thumbnails flowing through a giant condensed headline, on a 20s timeline of morphing states (v2 cylinder rebuild reverted by choice). React + Three.js (R3F). |
| Poster Reveal | [Open](poster-reveal/) | Aceternity Labs "GTA VI Poster" mechanism, original art: a layered collage poster assembled by a camera-zoom intro — staggered depth reveals, logo landing last on a blur spring, live tuning controls. React + Framer Motion. |
| Crowd Footer | [Open](crowd-footer/) | The footer is the main character: dark portfolio concept with folder-style project cards and a white strip where a hand-drawn B/W crowd pans with scroll — the designer stands in colour in the middle of it. React + Framer Motion + Lenis. |
| 3D Studio Pricing | [Open](3d-studio-pricing/) | MotionSites "3D Studio Pricing" section, the hardest of its 128: a real-time procedural floating island (faceted rock, moss plateau, glowing amber quartz, flower clusters) drifting and bobbing with lerped pointer parallax, giant "Studio rate" headline, and a live Rush-mode price configurator ($3,180 ↔ $2,660) with a mirrored reflection strip. React + Three.js (R3F) + Framer Motion. |
| Red Reviews Loop | [Open](reviews-loop/) | 21st.dev "Mood Board Carousel" red board only — photo tiles replaced with review cards: an endless filmstrip gliding clockwise in a rectangle around a fixed centre heading ("Word of mouth"), top → right, right ↓ down, bottom ← left, left ↑ up, ~48 px/s, no hover pause, square corners, hairline seams, scarlet on black. V2: mixed-size collage (wide top/bottom tiles, tall portrait sides) + the solid scarlet "Word of mouth" changeover card. V3: side cards run full height and cross the corner cells visibly (like the reference's wax seal), slower 32 px/s stately glide. V4: the timer sweep is gone — a solid scarlet cover sat over the section until scrolled into view. V5: the red screen was a centred rectangle inside the frame that split open on scroll (superseded). V6: random red smoke — procedural canvas puffs billow behind the centre title at random spots (sometimes left, sometimes right, like the reference), curling as they drift and fade. V7: the entrance is now a sequence — full red screen first, then it shrinks into the centred red rectangle inside the black frame, the inside stays red for a beat, then it fades to the normal black section. A small hero sits above so the scroll is real. React + Framer Motion. |

Rules of the lab: study the reference live first, rebuild it in our own stack
with original wording, verify from real renders — never copy paid source.
