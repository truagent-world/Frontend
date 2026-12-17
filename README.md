# TruAgent Frontend

**Web UI, Quick Start builder, Trace Viewer, and compiled Handbook for [TruAgent](https://github.com/truagent-world).**

Part of [TruAgent](https://github.com/truagent-world) · [Website](https://truagent-world.github.io/) · [Handbook](https://github.com/truagent-world/Handbook)

No runtime build step or `node_modules` required. The static site pairs locally with [TruLab](https://github.com/truagent-world/TruLab) for live Runs, and serves directly as the static showcase at <https://truagent-world.github.io/>.

## What's Inside

- **Homepage & Case Studies**: `TruLab.html` (`index.html`), `case.html`, and `replay.html` showcase TruAgent, interactive comparisons, and recorded Open Library studies.
- **Quick Start Builder**: `quick-start.html` and `builder/` provide the 5-step authoring flow (**Scenario → Agents → World → Tasks → Run**) with custom bundles and Python Custom Code support.
- **Trace Viewer**: `viewer/` provides the unified timeline and Metro map, standalone launcher, sample traces, build script, and checks.
- **Handbook**: `handbook.html` and `builder/handbook-data.js` are compiled from [Handbook](https://github.com/truagent-world/Handbook) (`user-guide.html` redirects to `handbook.html` with anchors preserved).
- **Diagrams**: `assets/` stores architecture and scenario SVGs synced from [Handbook](https://github.com/truagent-world/Handbook) plus case-study charts.

## Running Locally

Served by the sibling [TruLab](https://github.com/truagent-world/TruLab) backend (provides catalog, Run, and Custom Code APIs):

```bash
python3 -m trulab.web --session-admin --port 8766
```

Run the Trace Viewer standalone on any merged JSON/JSONL trace:

```bash
python3 viewer/viewer.py --input /path/to/merged.json --port 8771
```

## Rebuilding & Checks

```bash
# After editing Trace Viewer sources
python3 viewer/build_viewer.py
python3 viewer/check.py

# After editing Markdown or SVGs in the sibling Handbook repository
python3 builder/build-handbook.py
```

## Module Specs

- [Builder API](builder/API.md) · [Builder README](builder/README.md) · [Frontend Design](builder/FRONTEND_DESIGN.md)
- [Trace Viewer README](viewer/README.md) · [Trace Event Contract](viewer/docs/EVENTS.md) · [Trace Analysis](viewer/docs/TRACE_ANALYSIS.md)
