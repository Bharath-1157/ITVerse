# ITVerse frontend design system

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
