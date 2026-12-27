# ITVerse frontend design system

The light theme uses cloud blue, navy text, and cobalt controls. The dark theme uses midnight blue with periwinkle and sea-glass accents. The home page puts lesson search and Guided Start beside an illustration of a layered circuit and a direct link to Network Studio. Lesson titles use serif display type while controls and code retain their own type styles.

## Lesson illustrations and motion

Lesson figures pair an image and descriptive alternative text with an observation and a direct link to a trace. The C conversion lab branches from one pair of operands into two side-by-side results. Selecting an operation explains that point in the calculation. Playback traces both routes, and the initial comparison is readable with scripts disabled. The shared diagram player highlights relevant paths during step changes, shows progress, and honors reduced-motion preferences.

These illustrations are served from `public/lesson-images/`. The built-in image generator used the following prompts.

**`three-of-eight.jpg`**

> Use case: educational product photography. Create an original landscape editorial photograph for a beginner C programming lesson on the ratio three out of eight. Show exactly eight large identical round inset indicator lamps on a single cobalt blue lab instrument, arranged as precisely two evenly spaced horizontal rows of four, clearly countable. Exactly the first three lamps of the top row glow bright amber. All five remaining lamps are off, matte light blue-gray, including the top-right lamp and all four on the bottom row. Both rows must be completely visible head-on, camera flat parallel to the instrument, only these eight circles are visible as elements on the front panel. The device is elegantly framed in a pale ice-blue studio setting with tactile matte surfaces and clear visual distinction between lit and unlit lamps. Minimal editorial layout, soft directional shadows, restrained precise technical aesthetic, all content centred for a wide crop. No numerals, no letters, no logos, no text, no other buttons, no wires, no people. Landscape 3:2.

**`array-elements.jpg`**

> Use case: educational photoreal conceptual illustration for a beginner C lesson about walking through the elements of a four-element array. Show exactly four equally sized, separate matte anodized rectangular tiles with straight edges, aligned in one horizontal row with very narrow identical gaps on a pale icy blue lab bench. Countable from left to right, first tile cobalt blue, second tile cobalt blue, third tile turquoise sea-glass clearly highlighted, fourth tile cobalt blue. Elegant product photograph from high three-quarter angle, symmetric wide editorial framing, consistent dimensions and a clear row with all four whole tiles visible. Soft shadows and restrained technical design. Only four tiles, no stacked tiles, no other objects, no printed text, no numbers, no labels, no arrows, no logos, no hands. Landscape 3:2.

**`ethernet-connector.jpg`**

> Use case: educational technical product photography. Create a landscape reference image to orient newcomers in an Ethernet lesson. A close-up of one real, disconnected transparent eight-position modular Ethernet plug (8P8C) on a short section of muted blue Ethernet cable entering from lower left, socket end pointing right, on a pale icy blue matte lab bench. Side/front three-quarter macro angle so the row of narrow parallel gold metal contacts, clear plug body and spring retaining tab are visible. All important parts in the middle, wide crop, cool cobalt and pale-blue color story, realistic accurate industrial object, soft product studio lighting, faint shadows, visual clarity at a small mobile size. One connector, no second end or electronics, no text, no numerals, no logo, no watermark, no arrows or fake diagrams. Landscape 3:2.

## Home illustration

The original illustration is served from `public/signal-lab-hero.jpg`. It was created with the built-in image generator using this prompt.

> Use case: stylized-concept. Asset type: original editorial hero image for a programming and network-engineering learning lab, displayed in a 4:3 crop beside a headline. A single beautifully manufactured instrument built from a smoked deep-plum clear acrylic cube on a cream enameled square circuit board, exploded above it into three hovering finely etched translucent square layers. Show intricate fine burnt-copper signal traces and one clearly legible electric-lilac branching path through the layers. Three-quarter aerial product photograph, refined industrial design, warm angled studio lighting that illuminates edges, slight tactile paper grain, large shapes visible at mobile size. Entire outer background is deep inky aubergine with quiet wide margins and no floor clutter. Keep the entire device in the middle of the composition to allow crop at all edges. Rich but restrained color, high contrast, realistic materials and photoreal 3-D rendering, like a collectible technical museum exhibit. No text, no numerals, no type, no logos, no watermark, no text boxes, no people. Make the image wide landscape with subject clear even when cropped to 4:3.

## Baseline audit

| Page or flow | Observed before the redesign | Change |
| --- | --- | --- |
| Shared shell and controls | Two stylesheets defined the base palette and page width. Several filter families styled the same native controls independently. | Shared tokens, field treatment, component states, and expandable mobile navigation. |
| Home and course discovery | The first course entry was below the fold at a 390px viewport. Search and study choices competed with the landing treatment. | A shorter introduction, direct study actions, and a common search and filter layout. |
| Visuals and resources | The visual catalog rendered all 280 walkthroughs without a search control. The capture library overflowed the document by 578px at a 320px viewport. | Searchable, paginated walkthroughs and local scrolling for long capture evidence. |
| Networking and projects | In the Ethernet guide, the mobile outline pushed the article title to about 604px from the top. | Title-first detail pages with compact access to contents and published evidence. |
| Dashboard and account | The dashboard repeated resume actions among equally weighted panels. Permanent account deletion occupied the same primary stack as preferences. | A resume-first dashboard with actual learner milestones and an explicit disclosure for deletion. |
| Lessons, code, and assessments | The mobile lesson index could consume the first screen. Code, quizzes, and account forms had different control styles. | Collapsible lesson navigation, shared workspace actions, syntax-colored reference code, and clearer assessment and form states. |
| Arcade | Ordering rounds showed long code in four separate native selects. | A visible block library and program board, with touch and keyboard controls and a native form fallback. |

## Shared components

Load `design-system.css` before route styles. Use the surface, text, accent, border, spacing, and control tokens for both themes. Panels use `.panel`, controls use `.button` variants and native form elements, and available layout primitives include `.ui-field`, `.ui-toolbar`, `.ui-stack`, and `.ui-badge`. Page-specific styling belongs with the route.

Use the same status semantics for errors and successful updates. Keyboard focus stays visible, navigation works with JavaScript disabled, and motion follows the system preference. Use scroll regions for code and technical evidence where the content is intrinsically wider than the page.

Keep the next actionable lesson visible and ground progress indicators in saved records. Browser and local practice tools preserve the existing execution and scoring paths.

## Research used

- Shared color roles, typography, and field states were informed by [Vercel Geist](https://vercel.com/geist/introduction), [Stripe Apps design guidelines](https://docs.stripe.com/stripe-apps/design), and [GitHub Primer](https://primer.style/product/).
- Clear navigation and prioritization were informed by [Linear’s product guidance](https://linear.app/method) and [Primer’s progressive disclosure pattern](https://primer.style/product/ui-patterns/progressive-disclosure/).
- Direct course discovery, guided progression, visual explanation, and executable practice were informed by [Codecademy’s catalog](https://www.codecademy.com/catalog), [Duolingo’s path design](https://blog.duolingo.com/new-duolingo-home-screen-design/), [Brilliant](https://brilliant.org/), and [freeCodeCamp’s project-based curriculum](https://www.freecodecamp.org/news/responsive-web-design-certification-redesigned).
- Focus, reflow, motion, and a no-drag path for game controls draw on [Apple’s motion guidelines](https://developer.apple.com/design/human-interface-guidelines/motion), [WCAG reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), [WCAG target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), and [WCAG dragging movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html).

## Verification scope

Run `node scripts/check-design-system-ui.mjs` for the shared route and viewport matrix, keyboard navigation, theme contrast pairs, motion preference, and signed-in pages. The study, catalog, Arcade, and editable project suites check the corresponding tasks. These checks provide regression evidence for representative flows and do not constitute a full assistive technology or WCAG conformance audit.

The dashboard uses the stored last lesson, recorded completions, recent quiz attempts, and Arcade activity. A learner-configured daily goal target and complete history of lesson opens require additional persisted data.
