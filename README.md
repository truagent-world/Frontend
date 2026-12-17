# TruAgent Frontend

The web UI for **TruAgent**, a multi-agent experimentation ecosystem. This repository contains the static pages, the Quick Start scenario builder, and the standalone Trace Viewer that pair with the TruLab core kernel and CLI.

## What's Inside

- **Homepage**: `TruLab.html` (also served as `index.html`) introduces TruAgent and links to example scenarios, sample traces, and the Handbook.
- **5-step Quick Start builder**: `quick-start.html` and `builder/` provide the Scenario → Agents → World → Tasks → Run authoring flow, including custom scenario bundles and Python Custom Code support.
- **Trace Viewer**: `viewer/` contains the unified detailed timeline and Metro map, standalone Python launcher, examples, build script, and tests.
- **Handbook**: `handbook.html` and `builder/handbook-data.js` are generated from the sibling `Handbook` repository (`truagent-world/Handbook`) via `python3 builder/build-handbook.py` (`user-guide.html` redirects to `handbook.html` to preserve legacy links and anchors).
- **Scenario preview diagrams**: `assets/scenario-*.svg` holds the diagrams referenced by `builder/cases.js` for case pages.

## Running Locally

The static pages are designed to be served by the **TruLab** core backend, which also provides the catalog, run, and Custom Code APIs:

```sh
python3 -m trulab.web --session-admin --port 8766
```

Open `http://localhost:8766/` for the homepage, `http://localhost:8766/quick-start.html` for Quick Start, or `http://localhost:8766/handbook.html` for the Handbook. The web server looks for these frontend files; see [TruLab](https://github.com/truagent-world/TruLab) for installation and backend setup.

The Trace Viewer can also be run standalone on any merged trace JSON/JSONL file:

```sh
python3 viewer/viewer.py --input /path/to/merged.json --port 8771
```

After editing viewer sources, rebuild the bundle and run the checks:

```sh
python3 viewer/build_viewer.py
python3 viewer/check.py
```

After editing Markdown or SVGs in the sibling `Handbook` repository, rebuild the Handbook pages and copy synced diagrams:

```sh
python3 builder/build-handbook.py
```

## Ecosystem

TruAgent is organized into focused repositories:

| Component | Repository | Role |
| --- | --- | --- |
| TruAgent | [truagent-world](https://github.com/truagent-world) | Overall project and organization |
| TruLab | [TruLab](https://github.com/truagent-world/TruLab) | Core kernel, CLI, and local web backend |
| Frontend | [Frontend](https://github.com/truagent-world/Frontend) | Web UI: homepage, Quick Start builder, and Trace Viewer |
| Handbook | [Handbook](https://github.com/truagent-world/Handbook) | Guides, concepts, references, and scenario write-ups |
| Scenarios | [Scenarios](https://github.com/truagent-world/Scenarios) | Runnable scenario packages |

## Module Documentation

- [Builder API](builder/API.md): local web backend endpoints, payloads, and security boundaries.
- [Frontend Design](builder/FRONTEND_DESIGN.md): information architecture, entrypoints, and case display.
- [Builder README](builder/README.md): Quick Start flow, saving, Run History, and Custom Code.
- [Trace Viewer README](viewer/README.md): viewer features, launch instructions, and checks.
- [Trace Event Contract](viewer/docs/EVENTS.md): canonical event schema and semantics.
- [Trace Analysis](viewer/docs/TRACE_ANALYSIS.md): timeline relationships and future dependency analysis design.
