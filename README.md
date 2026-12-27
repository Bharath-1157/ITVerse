# ITVerse

**Your Complete IT Learning Universe**

ITVerse is an open source learning platform for IT careers. It connects lessons, practice, assessments, and progress across programming and networking paths.

| Path | What you can study |
| --- | --- |
| Python | Python fundamentals, data structures, testing, and backend foundations |
| C, C++, and Java | Language fundamentals, memory and ownership, collections, and object oriented programming |
| JavaScript, TypeScript, HTML, and CSS | Language and browser fundamentals, structured pages, types, and responsive layouts |
| SQL, Bash, Go, and Rust | Data queries, shell automation, and foundations for systems programming |
| Networking Engineer | Packet flow, Ethernet, IPv4, transport, network services, OSPF, BGP, and SONiC fundamentals |

Browse lessons as a visitor. Create an account to choose a career goal, take assessments, save private notes and bookmarks, and track progress. Your dashboard recommends the next lesson or a topic to review, and shows readiness based on recent practice.

[Browse the live ITVerse curriculum](https://itverse-production.up.railway.app/learn) · [Create a learner account](https://itverse-production.up.railway.app/register) · [Programming expansion and validation](docs/PROGRAMMING_EXPANSION_STATUS.md)

## ITVerse Arcade

Choose traditional lessons, game-based learning, or a combined path. Each mission links to an existing lesson and its evidence. Guests can practice, and signed-in learners build a private skill tree with saved progress. The leaderboard uses opt-in aliases.

Every programming course and the networking path have an editable project and a professional boss battle with a starter, acceptance cases and worked solution. JavaScript, HTML and CSS projects run in the browser. Download the native checkers for the other projects.

[Open ITVerse Arcade](https://itverse-production.up.railway.app/arcade) · [Mission-to-concept matrix](docs/ARCADE_COVERAGE.md) · [Lesson benchmark audit](docs/LESSON_BENCHMARK_MATRIX.md)

## Frontend design

Open **Visual** in any published lesson to step through code execution, browser interpretation, SQL results, or network flow. Select a node to inspect its current state and follow its connections. Mapped programming steps link to the relevant source. Network traces link to available packets and simulations.

The frontend shares theme tokens, navigation, fields, buttons, and panel styles across public pages and the learner workspace. See the [design system and verification scope](docs/FRONTEND_DESIGN.md).

## Run locally

Requires Node.js 24 or later. There are no third-party runtime packages.

```sh
node src/server.mjs
```

Open [ITVerse at localhost:3000](http://localhost:3000). The app applies its migrations and creates `data/itverse.sqlite` on first launch. To use the example environment variables, copy `.env.example` to `.env` and run `npm start`.

Docker Compose can also serve the app at [localhost:3000](http://localhost:3000).

```sh
docker compose up --build
```

## Verify

```sh
npm run validate:content
node --test
npm run check:lessons
```

## Project guide

- Start with `/start`, follow the prerequisite graph at `/concept-map`, and open `/language-reference` for version scope and library areas. [Playable learning plan](docs/PLAYABLE_LEARNING_PLAN.md)
- Open `/c-workshop` for build, memory, and search labs, `/studio/network` for packet scenarios, and `/visual-inventory` for protocol visualization coverage.
- Use `/language-workshops` for standalone examples in additional languages and `/practice-lab` to verify a stable merge against six cases. Network Studio includes a downloadable Python worksheet for WebSocket, PPP, and RIPv2.
- Use `/interview` for role-based practice, hints, worked answers, and an optional local review deck.
- Open `/curriculum-map` on a running instance for the shared learning order, language comparison, and planned protocol work. Use `/glossary` for definitions and examples, or search both from `/learn`. [Scope and staged implementation plan](docs/CURRICULUM_SCOPE_PLAN.md)
- [Protocol field guides](https://itverse-production.up.railway.app/protocols) · [CLI configuration library](https://itverse-production.up.railway.app/configurations) · [RFC study index](https://itverse-production.up.railway.app/standards) · [Guided programming projects](https://itverse-production.up.railway.app/practice)
- [Interactive OSI walkthrough and packet decoders](https://itverse-production.up.railway.app/tools/osi) · [Packet capture library](https://itverse-production.up.railway.app/captures)
- [Programming and networking walkthroughs](https://itverse-production.up.railway.app/visuals) · [Concept-level curriculum coverage](https://itverse-production.up.railway.app/coverage) · [Research and authorship](docs/CURRICULUM_RESEARCH.md)
- [Architecture and routes](docs/architecture.md)
- [Write and review lessons](docs/content.md)
- [Project audit](docs/PROJECT_AUDIT.md) · [Programming matrix](docs/CURRICULUM_COMPLETION_MATRIX.md) · [Networking matrix](docs/NETWORKING_COVERAGE_MATRIX.md) · [Source index](docs/SOURCE_REFERENCE_INDEX.md) · [Next tasks](docs/NEXT_TASKS.md)
- [Deployment and backups](docs/deployment.md)
- [Production verification](docs/DEPLOYMENT_STATUS.md) · [Lab validation](docs/LAB_VALIDATION_REPORT.md)
- [First networking lab](networking-labs/ospf-basics/README.md)
- [Runnable Linux VLAN lab](networking-labs/vlan-forwarding/README.md)
- [Reproduce the packet foundations capture](networking-labs/packet-foundations/README.md)
- [Inter-VLAN routing and MTU](networking-labs/inter-vlan-routing/README.md) · [TCP retransmission](networking-labs/tcp-retransmission/README.md) · [Static VXLAN](networking-labs/vxlan-overlay/README.md) · [eBGP prefix policy](networking-labs/bgp-prefix-policy/README.md) · [Offline SCTP chunk lab](networking-labs/sctp-chunks/README.md)
- [Connect a private Ollama model](docs/mentor.md)
- [Contributing](CONTRIBUTING.md) and [MIT license](LICENSE)

Networking labs run on a separate Linux lab host. The optional course-grounded Mentor requires its own model service. Hosted labs, sandboxed code execution, and further curriculum work are tracked in the next tasks.
