# Playable learning implementation plan

The starting point is ITVerse v0.15.0 at `ec57125`. It has the public curriculum map, glossary, scope registries, lesson diagrams, assessments, Arcade missions, and anonymous reading. It has no synchronized packet and device inspector, role-based interview bank, or optional learner starting diagnostic.

## First release scope

| Learner problem | Deliverable | Acceptance check |
| --- | --- | --- |
| A learner sees individual headers without knowing which fields change at a router. | One end-to-end DNS packet studio with a normal route and a missing-route comparison. | Predict a routing decision, step through the same versioned events in topology and text, inspect fields and device decisions, then rerun the alternate scenario. |
| A learner can pass a quiz but needs to explain the reasoning aloud. | A small Interview Prep bank covering systems, programming, backend and networking. | Filter by a practice goal, retrieve a short answer, reveal hints or deeper coaching, and open the prerequisite lesson. |
| A learner has an interest but cannot choose an appropriate first task. | An optional Guided Start with C and networking routes built from real lessons, prerequisites and practice. | Choose or skip a goal at a phone viewport. Get an ordered path with reasons and keep lessons open without an account. |

The sequence uses one technical decision at a time and links practice to the relevant concept. The routed topology follows the small-network progression described by GNS3. Separating explanation from practice follows the learning-path and exercise organization documented by MDN and Exercism. The implementation uses original scenarios, text, and presentation. [MDN learning modules](https://developer.mozilla.org/en-US/docs/Learn_web_development) · [Exercism track authoring](https://exercism.org/docs/building/tracks) · [GNS3 topology tutorial](https://docs.gns3.com/docs/getting-started/your-first-gns3-topology)

## Implemented learning tools

- Four guided paths, an 18-concept prerequisite map, three C Workshop labs, a library and runtime reference for the 12 published programming paths, and 16 role-based interview prompts connect to the canonical lessons and assessments.
- Network Studio contains 16 stepped scenarios and an offline Python worksheet for WebSocket frames, PPP LCP and RIPv2 metrics. The visualization inventory links each published scenario to its matching protocols.
- Language Workshops supplies starter exercises with expected outputs and independently checked edge cases. Each workshop links to related lessons and first-party language documentation.
- Practice Lab saves demonstrated evidence when the learner’s stable merge rules pass all six published cases. The lab links to C17 and Python references and a printable rubric.

## Learner controls and authoring

Guided Start stores anonymous lesson progress, check results, bookmarks, notes, and review flags in local storage. The learner can export, import, or reset these records. XP is awarded once per guided check. Interview Prep stores self-assessed review status and retry dates on the browser, with optional timers. Existing signed-in lesson progress remains available through the dashboard.

Use the existing design tokens for focus, type, spacing, accent, and surfaces. The interactive studios use explicit controls for stepping, playback, focus and speed. Playback starts with learner input, follows reduced-motion settings, and keeps a readable transcript and ordinary links for no-script study. [Design system](FRONTEND_DESIGN.md) · [Authoring guide](content.md#author-a-mission-simulation-or-interview-prompt)

Use `/visual-inventory` to see which protocols have a source-linked event model, byte decoder or wire table, and a per-step state view. Use `/language-reference` to inspect each published course’s version scope and coverage evidence. Entries without a dedicated lesson or scenario remain visible as planned.
