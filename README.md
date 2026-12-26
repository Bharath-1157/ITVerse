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
```

## Project guide

- [Protocol field guides](https://itverse-production.up.railway.app/protocols) · [RFC study index](https://itverse-production.up.railway.app/standards) · [Guided programming projects](https://itverse-production.up.railway.app/practice)
- [Architecture and routes](docs/architecture.md)
- [Write and review lessons](docs/content.md)
- [Curriculum coverage and publishing roadmap](docs/curriculum-roadmap.md)
- [Deployment and backups](docs/deployment.md)
- [Development progress](docs/progress.md)
- [First networking lab](networking-labs/ospf-basics/README.md)
- [Runnable Linux VLAN lab](networking-labs/vlan-forwarding/README.md)
- [Contributing](CONTRIBUTING.md) and [MIT license](LICENSE)

The web app supports individual learner accounts and built-in assessments. The networking lab runs separately on a learner's lab host. Hosted labs, an AI Mentor, a sandboxed coding playground, and the larger curriculum are tracked in the roadmap.
