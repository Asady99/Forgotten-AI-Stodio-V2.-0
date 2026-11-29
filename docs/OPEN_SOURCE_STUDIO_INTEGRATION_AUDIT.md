# Open-source Studio Integration Audit

Date: 2026-11-29

## Purpose

Extend Forgotten AI Studio V2.0 without replacing its existing 14-agent system, Workers, or production D1 data. Preserve owner approval before publication. No paid provider, GPU rental, or external API is enabled by this audit.

## Verified existing project baseline

- Repository: `Asady99/Forgotten-AI-Stodio-V2.-0`.
- Frontend files inspected: `index.html`, `script.js`, `style.css`, `ai.js`. The current `ai.js` posts a prompt to the existing AI Worker.
- The default-branch README describes the app as development in progress. `agents.js` was not found on the default branch during this inspection.
- Live production D1 `forgotten-ai-studio-db` was read-only inspected: 14 active agent rows, 1 project, 13 pending tasks, 8 approval records, 7 scripts, 100 research records, and no completed video/voiceover records.
- The 14 agents were read from D1 and confirmed active: Research; Topic and Trend; Fact Checking; Storytelling; Scriptwriting; Director and Storyboard; Visual Creation; Voiceover; Video Production; Thumbnail and Packaging; YouTube SEO; Upload and Scheduling; Analytics and Improvement; Crypto Intelligence.
- Existing production Workers include `forgotten-ai-studio`, `forgotten-agents-api`, `forgotten-scripts-api`, `forgotten-approvals-api`, and a separate `forgotten-ai-studio-runner-staging`.
- The staging runner binds Workers AI and a separate D1 database `forgotten-ai-studio-staging-db`; it is not bound to production D1.
- The staging D1 already has durable queue tables, production jobs, job attempts, agent runs/outputs, production approvals, production assets, and queue triggers.
- The staging runner implements a 9-step text-agent workflow ending at `awaiting_owner_approval`, uses Workers AI (default model `@cf/meta/llama-3.1-8b-instruct`), has no paid fallback, and exposes an authenticated internal tick endpoint. Its health route reports `configured_not_verified` rather than claiming a completed test.
- Staging currently contains one disposable smoke job in `queued` state, one pending queue item, zero agent runs, zero outputs, and zero production approvals. It has not yet demonstrated a successful run.
- No production Worker, production D1 record, or live deployment was changed by this audit.

## Candidate review

### AI Video Studio — MIT application code

Repository: https://github.com/06pratyush/ai-video-pipeline

Potential role: isolated GPU render worker. Its documented pipeline uses Gemma via Ollama for scene prompts, FLUX keyframes/character sheets, Wan2.2 animation via ComfyUI, Kokoro TTS, Whisper word timing, music, RIFE interpolation, optional upscaling, and FFmpeg assembly.

The application is MIT licensed; preserve the copyright and license notice if code is copied. Model weights and bundled dependencies have separate licenses. FLUX.1 Kontext dev is marked non-commercial; the repository documents a Schnell path as the commercial-friendly option. Its README reports minimum NVIDIA 8GB VRAM, 16GB RAM and 45GB free disk. These are project-reported requirements, not independently tested by Forgotten AI Studio.

Decision: promising GPU worker candidate, subject to a clean install, security review, API wrapper, model-license review, and real end-to-end render test. Do not embed its desktop UI in the main app.

### OpenMontage — AGPL-3.0

Repository: https://github.com/OpenMontageInc/OpenMontage

Potential role: study its production pipeline contracts, research/source handling, review gates, provider selection, asset provenance and render QA.

AGPL-3.0 permits modification and reuse under its terms, but network interaction with a modified AGPL program can trigger source-offer obligations. Do not copy its code into the current Cloudflare app until the source-sharing implications are deliberately accepted. Prefer independently implementing compatible interfaces, or isolating an AGPL service with required notices and source availability.

The README requires Python, FFmpeg, Node.js and an AI coding assistant. It documents optional local video models and no-key archival/stock-footage paths. These claims require runtime validation.

### Maestro — restricted non-commercial evaluation license

Repository: https://github.com/Blizaine/Maestro

Not selected for integration. Its license notice restricts paid distribution, hosted services, APIs, backend/automated services and integrations. Do not use it as a Forgotten AI Studio service component without separate written permission/licensing.

## Architecture decision

1. Keep the current 14-agent production control plane and production D1 as the source of truth.
2. Treat the existing staging durable queue/agent runner as a pre-existing component to test and improve, not as a new system to duplicate.
3. Keep the staging runner and its staging D1 isolated from production until its smoke job passes and its stage outputs are reviewed.
4. Add a separate GPU render worker after the existing text/creative workflow. The GPU worker receives only a validated, owner-approved render package.
5. Use an independently maintained adapter and a versioned JSON contract between the agent control plane and GPU worker.
6. Keep research citations, FACT / LEGEND / DRAMATIZED labels, emotion maps and owner approvals in the control plane.
7. Keep publishing separate: approval to render is not approval to publish.
8. Use FFmpeg and independent QA for final assembly, captions, audio, duration, dimensions and output integrity.

## Follow-up source review (2026-11-29)

A deeper read-only inspection of the live staging Worker source and Cloudflare settings is recorded in `docs/STAGING_RUNNER_GAP_ANALYSIS.md`. Important verified corrections:

- The Worker defines a `scheduled()` handler, but the live Worker schedules endpoint currently returns an empty array. There is no configured Cron Trigger.
- The nine-stage pipeline is text-only. The stages called visual creation, voiceover and rendering explicitly prepare plans and do not create media.
- The stage labels include Quality Control Agent and Final Review Agent, which are not in the confirmed production 14-agent roster; several production roles are not represented in the staging sequence.
- The current runner calls Workers AI directly and has no deterministic fake-model provider. Do not execute the queued smoke job until a no-inference test seam exists.
- Further MIT candidates: Motion Atlas (mock/real provider seam, ComfyUI queue/progress) and Aftertake (agent-facing MCP/editor/finishing architecture).
- FlixML is confirmed AGPL-3.0; its README documents API-key enforcement disabled by default. It is architecture reference only unless licensing and deployment security are deliberately addressed.
- Vidia Open Studio is confirmed AGPL-3.0-only. It is not selected for code reuse under the current approach.

## Files added on this branch

- `schemas/render-job.v1.schema.json`: initial versioned GPU render payload schema.
- `docs/RENDER_WORKER_CONTRACT.md`: worker lifecycle and safety contract.
- This audit document.

The schema/contract are design artifacts only; no render worker endpoint currently consumes them. They must be reconciled with the existing staging job schema before implementation.

## Safety and release gates

- No publishing without explicit recorded owner approval.
- No secrets in source code, payloads or logs.
- Review every model, voice, music, font and footage license separately.
- Do not claim integration or functionality until automated tests and a real sample render pass.
- Do not rent/start a paid GPU instance without explicit approval of provider, GPU class, spending cap and billing period.
- Keep work on a feature branch and use a draft PR. Do not merge to the default branch until tests pass and the user approves.

## Next sequence

1. Reconcile the existing staging runner, staging D1 schema and live 14-agent production API.
2. Run the disposable staging smoke job only after confirming its intended test effect and resource usage.
3. Add a mock GPU worker and test job-to-result flow without renting a GPU.
4. Connect the MIT AI Video Studio render engine behind an isolated adapter after license and security review.
5. Deploy to a GPU rental only after explicit budget/provider approval.
6. Render and inspect a short documentary sample before enabling real projects.


## Legal source register added (2026-11-29)

A detailed legal and asset-rights register is now maintained in `docs/LEGAL_SOURCE_AND_LICENSE_REGISTER.md`. It distinguishes repository code licenses from model-weight terms, runtime dependencies, fonts/music/footage, and the rights in generated outputs. It records the key decisions:

- Preferred candidates for further testing: Motion Atlas (MIT), Aftertake (MIT), AI Video Studio application code (MIT), FireRed-OpenStoryline code (Apache-2.0), Whisper (MIT), Kokoro-82M weights (Apache-2.0), Wan 2.2 TI2V 5B weights (Apache-2.0).
- ComfyUI is GPL-3.0; keep it isolated and do not copy its source into the app without a GPL review.
- FlixML and Vidia are AGPL; architecture reference only under the current licensing strategy.
- XTTS-v2 weights/outputs are CPML non-commercial-only; exclude from monetized publishing.
- LTX-2.5 weights use the separate LTX-2.x Community License, not Apache-2.0. Individual monetized creator use needs confirmation before production.
- FFmpeg is LGPL-2.1-or-later by default; optional GPL/nonfree components alter compliance.
- Smithsonian CC0, Library of Congress, Wikimedia Commons and NASA media each require item-level rights verification; a source website is not a blanket license.

No code, models, assets or license acceptance were imported/performed by this review. The new register is a due-diligence record, not legal advice.


## Legal and asset-rights gate (2026-11-29)

- Full register: `docs/LEGAL_SOURCE_AND_LICENSE_REGISTER.md`.
- Machine-readable record: `schemas/asset-license-record.v1.schema.json`.
- The schema records provenance, SHA-256 hashes, exact license evidence, intended use (private/public/monetized/client), model metadata, dependency metadata and a human review status.
- The schema JSON was fetched from GitHub and parsed successfully. It is not yet connected to the staging Worker or enforced by CI.
- The legal register now includes Pakistan's Copyright Ordinance framework, YouTube's inauthentic/reused-content monetization rules, and realistic synthetic-content disclosure requirements.
- No source code, models, model weights, fonts, music, archival media or voice files were copied into the project by this review. All candidate components remain research-only until individually pinned and approved.


## Original implementation started: deterministic render rights gate

A project-owned implementation has now been added on this feature branch:

- `src/render/rights-gate.mjs` validates owner render approval, a per-render rights manifest, asset/source checksums, license-evidence hashes, review status and intended-use compatibility.
- Monetized jobs fail closed if any asset is marked non-commercial or its commercial permission is conditional, unknown or not allowed.
- `MockRenderProvider` returns only a deterministic mock descriptor. It does not create an MP4, call Workers AI, access a GPU, make network requests or incur inference charges.
- `tests/render/rights-gate.test.mjs` covers approved and rejected paths using Node's built-in test runner.
- `.github/workflows/render-rights-gate.yml` runs the focused test suite on relevant pull requests and feature-branch pushes.

This is the first executable vertical slice, not a complete render engine. The gate is a focused policy validator, not a full JSON Schema 2020-12 implementation. It is not yet connected to the live staging runner or production API. CI results must be checked before describing the tests as passing.
