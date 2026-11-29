# Open-source Studio Integration Audit (Initial)

Date: 2026-11-29

## Purpose

Extend Forgotten AI Studio V2.0 without replacing its existing 14-agent system, existing Cloudflare Workers, or D1 data. All integration work must preserve human approval before publication. No paid provider, GPU rental, or external API is enabled by this audit.

## Existing project baseline

- Repository: `Asady99/Forgotten-AI-Stodio-V2.-0`
- Existing frontend files inspected: `index.html`, `script.js`, `style.css`, `ai.js`.
- `ai.js` currently posts a prompt to the existing AI Worker URL.
- The current README describes the project as development in progress.
- The `agents.js` path was not found on the default branch during this inspection; the live 14-agent API must be treated as the source of truth until its deployment/source mapping is verified.
- No production code or Cloudflare configuration has been changed by this audit.

## Candidate review

### AI Video Studio — MIT application code

Repository: https://github.com/06pratyush/ai-video-pipeline

Potential role: a separately deployed GPU render worker for script-to-video jobs. Its documented stages include local LLM scene prompting, character/keyframe generation, Wan2.2 animation, Kokoro TTS, Whisper word timing, music, interpolation, and FFmpeg assembly.

The repository's application code is MIT licensed. Preserve its copyright and license notice if any code is copied. Model weights and bundled dependencies have separate licenses; notably FLUX.1 Kontext dev is marked non-commercial, while the repository documents a commercial-friendly Schnell path. The README reports a minimum of NVIDIA 8GB VRAM, 16GB RAM, and about 45GB free disk. These are project-reported requirements, not independently benchmarked by Forgotten AI Studio.

Integration decision: promising candidate for a remote GPU worker, subject to a clean install, security review, API wrapper, model-license review, and end-to-end render test. Do not embed its desktop UI into the main app.

### OpenMontage — AGPL-3.0

Repository: https://github.com/OpenMontageInc/OpenMontage

Potential role: research-to-render orchestration patterns, stage contracts, production pipelines, review gates, source tracking, and render QA.

The repository is AGPL-3.0. Network use of a modified AGPL program can trigger source-offer obligations to users interacting with it. Do not copy its code into the proprietary/current Cloudflare app until the distribution and source-sharing implications are deliberately accepted. Prefer studying its workflow contracts and independently implementing compatible interfaces, or keeping an unmodified/modified AGPL service isolated with required notices and source availability.

Its README documents Python, FFmpeg, Node.js and an AI coding assistant prerequisite. It also documents optional local video models and no-key archival/stock-footage paths. These are README claims pending our own runtime tests.

### Maestro — restricted non-commercial evaluation license

Repository: https://github.com/Blizaine/Maestro

Not selected for integration. Its repository license notice restricts paid distribution, hosted services, APIs, backend/automated services and integrations. It is not suitable as a component of the Forgotten AI Studio service without separate written permission/licensing.

## Proposed architecture

1. Keep Forgotten AI Studio / Cloudflare as the control plane: projects, users, agent orchestration, task queue, approvals, audit trail and output metadata.
2. Define a versioned render-job contract (JSON) between the existing agents and a remote GPU worker.
3. Run generation in an isolated GPU worker. The worker downloads only allowlisted, license-reviewed model assets and reports progress/results to the control plane.
4. Keep research/source citations, FACT / LEGEND / DRAMATIZED labels, scene emotion maps and user approval in the existing agent workflow.
5. Use FFmpeg and an independently maintained export/QA stage for final assembly, captions, audio checks, dimensions, and output validation.
6. Add provider/model adapters so one model can be replaced without changing the 14-agent orchestration.

## Safety and release gates

- No publishing without explicit human approval.
- No API keys, credentials, or private tokens in source code or logs.
- Verify every model, voice, music and footage license separately from the application license.
- Do not claim a component is integrated or working until an automated smoke test and a real sample render pass.
- Do not rent or start a paid GPU instance without explicit user approval of the provider, GPU type, budget and billing period.
- Integrate via a feature branch and draft PR; do not merge into the default branch until tests pass and the user approves.

## Next implementation sequence

1. Verify the live 14-agent API and map its agent IDs to the repository/deployment source.
2. Inspect current Worker routes, D1 schema, authentication and queue behavior.
3. Add the render-job schema and worker adapter behind a disabled feature flag.
4. Build a mock worker test before connecting a GPU.
5. Deploy the GPU worker only after the user selects and approves a rental budget.
6. Run a short sample documentary render, inspect video/audio/subtitles, then enable the feature for real projects.
