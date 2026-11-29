# Staging Runner Gap Analysis and GPU Candidate Review

Date: 2026-11-29

## Executive result

The existing staging runner is a useful foundation, but it is not yet a production video pipeline and must not be represented as one. The code has a durable D1 queue, leases, retries, Workers AI text-stage execution, and an owner-approval terminal state. It does not currently generate images, synthesize audio, call ComfyUI, render MP4, or publish.

This review was performed read-only against the staging Worker source, Worker settings, and staging D1 configuration. No job was executed and no model inference was triggered.

## Verified staging runner findings

### Runtime and triggers

- Worker: `forgotten-ai-studio-runner-staging`.
- Bindings: D1 named `DB` pointing to isolated staging database `18b43261-72e4-4306-b5fe-224e78dd0f24`; Workers AI named `AI`; secret binding `RUNNER_TOKEN`.
- Worker code exposes `GET /health` and authenticated `POST /internal/tick`.
- Worker code also defines `scheduled()`, but the live Cloudflare Worker schedules endpoint returned an empty schedules array. Therefore there is currently no configured Cron Trigger; the scheduled handler will not run automatically.
- Health code intentionally returns `configured_not_verified` when bindings exist. This is not a successful pipeline test.
- The staging smoke job remains queued; it was not executed. The runner calls Workers AI directly from `processOne`, so executing it could consume Workers AI usage. No inference was started.

### Actual nine-stage sequence in the Worker source

| Current stage | Next stage | Worker agent label | Actual operation described by prompt |
|---|---|---|---|
| queued | researching | Research Agent | Create a sourced research brief; separate facts, legends and unknowns |
| researching | scripting | Scriptwriting Agent | Write scene-based script with truth labels |
| scripting | fact_checking | Fact Checking Agent | Audit claims and identify two-source checks |
| fact_checking | storyboarding | Director & Storyboard Agent | Scene direction and emotion map |
| storyboarding | creating_visuals | Visual Creation Agent | Create a shot-generation plan; explicitly does not generate images |
| creating_visuals | creating_voice | Voiceover Agent | Prepare voice notes; explicitly does not synthesize audio |
| creating_voice | rendering | Video Production Agent | Prepare an edit decision list and FFmpeg plan; explicitly does not render MP4 |
| rendering | quality_review | Quality Control Agent | Text-based QA checklist |
| quality_review | awaiting_owner_approval | Final Review Agent | Text-based owner review report |

The stage named `rendering` is only a text-planning step. No ComfyUI client, model download, media-generation provider, FFmpeg execution, MP4 artifact writer, or FFprobe validation was found in the inspected runner source.

### Mapping gap against the live 14-agent production roster

The production roster remains the source of truth. The current runner references only some roles and uses two labels that are not in that 14-agent roster.

| Production agent | Current staging coverage |
|---|---|
| Research | Partial: research prompt exists |
| Topic and Trend | Missing |
| Fact Checking | Partial: claim-audit prompt exists; source verification is not independently enforced by this code |
| Storytelling | Missing |
| Scriptwriting | Present |
| Director and Storyboard | Present |
| Visual Creation | Planning only; no generation |
| Voiceover | Planning only; no synthesis |
| Video Production | Planning only; no render |
| Thumbnail and Packaging | Missing |
| YouTube SEO | Missing |
| Upload and Scheduling | Missing by design at this stage; publishing must remain separately gated |
| Analytics and Improvement | Missing |
| Crypto Intelligence | Missing |
| Quality Control / Final Review | Present as extra prompt labels, not as named members of the 14-agent roster |

Do not simply add all 14 roles as sequential LLM calls. First define which roles are applicable by project type, which are parallel, and which are gated. Crypto Intelligence should not be inserted into documentary production by default. Upload/Scheduling must remain a separate publish workflow requiring a second explicit approval.

### Important implementation constraints

1. The current runner directly calls `env.AI.run`; there is no provider interface or mock injection seam yet.
2. There is no configured Cron Trigger. The authenticated manual tick is available, but should not be called for the current smoke job until a no-inference test mode exists.
3. The staging database is isolated from production. Preserve this boundary.
4. Existing staging schema supports its current job formats; do not insert `feature_film` until schema constraints and migrations are reviewed.
5. The new render-job schema is a proposed GPU handoff contract, not the current staging database schema. Add an explicit adapter/mapping layer rather than forcing a schema replacement.
6. Render approval and publish approval must be distinct records and distinct actions.

## Additional open-source GPU/editor candidates

### Motion Atlas — MIT

Repository: https://github.com/OsamaAnsar/motion-atlas

Verified source: repository `LICENSE` is MIT. Its README and architecture document describe a Next.js/FastAPI control plane, FIFO queue, ComfyUI integration, Wan 2.2 TI2V 5B, WebSocket progress, GPU telemetry, persisted generation metadata, and a browser/API demo mode that can run without a GPU. The README reports an end-to-end RTX 3070 8 GB test for a short 640x384, 49-frame clip; this is the maintainer's claim, not our independent test.

Best use here: study or adapt the small provider contract, queue semantics, progress events, metadata and mock-vs-real provider separation. Its demo mode is a good pattern for a no-cost integration test. It is not a complete documentary/movie studio and its documented real path is built around a local NVIDIA GPU, so remote GPU support still needs an adapter.

### Aftertake — MIT

Repository: https://github.com/ItsSNOWMOBILE/aftertake

Verified source: repository `LICENSE` is MIT. The README describes native ComfyUI workflows, agent-facing MCP tools, project/film editing, reproducible generation records, media finishing and export. Its model table lists separate model licenses (including Apache-2.0 components), and explicitly states model weights retain their own terms.

Best use here: inspect the MCP tool surface and editing/finishing architecture for a future editor adapter. Do not import its model bundles blindly; pin each model card and license. It is a stronger editing/agent-integration reference than a replacement for the existing 14-agent control plane.

### FlixML Studio — AGPL-3.0

Repository: https://github.com/ortegarod/flixml

Verified source: repository `LICENSE` is GNU AGPL v3. Its README describes a ComfyUI-native REST API, React studio, GPU provider routing, projects/scenes/shots, persistent characters, LoRA associations and per-agent API keys. It also documents that API keys are not required by default in a fresh installation (`security.require_api_key=false`).

Best use here: architecture study only unless the project owner deliberately accepts AGPL obligations and secures the deployment. Do not copy its code into the Cloudflare app under the current private/proprietary project assumptions. Its default open API configuration must be changed before any network exposure.

### AI Video Studio / ai-video-pipeline — MIT application code

Repository: https://github.com/06pratyush/ai-video-pipeline

Best use: candidate for a dedicated GPU render engine (Wan/ComfyUI, voice, subtitles and FFmpeg). The application MIT license does not grant rights to every model or asset. Review exact model terms, weights, nodes and dependencies before deployment. Its published hardware requirements are maintainer guidance, not a guarantee of remote-provider cost or throughput.

### Vidia Open Studio — AGPL-3.0-only

Repository: https://github.com/Vidia-Tools/Vidia-Open-Studio

Its own README explicitly identifies AGPL-3.0-only and explains the network source-offer requirement for modified versions. It has a Cloudflare + RunPod/ComfyUI architecture, but it is not selected for code reuse under the current licensing approach. Use as a design reference only unless AGPL obligations are accepted.

## Recommended architecture choice

Do not replace Forgotten AI Studio's dashboard, production D1, Workers, or 14-agent control plane with any candidate.

1. Keep Forgotten AI Studio as the control plane and owner-approval authority.
2. Refactor the staging runner to use a `TextModelProvider` interface with a deterministic fake provider for tests; keep the current Workers AI provider as one implementation.
3. Correct the stage/agent mapping and distinguish planning from actual media-generation states.
4. Add a separate `RenderProvider` interface with a mock implementation first.
5. Use Motion Atlas as the first reference for a small, testable mock/real provider seam; inspect Aftertake for editing/agent tooling; evaluate AI Video Studio as a GPU engine only after model/license checks.
6. GPU worker must accept only an approved, signed/validated render package, never a free-form unauthenticated public request.
7. Store artifacts in a controlled object store with expiring access; do not expose ComfyUI itself publicly.
8. Validate actual output with FFprobe and automated checks before marking a job complete.
9. Keep upload/publishing outside the render worker and require a separate owner decision.

## Next engineering gates

- [ ] Add a deterministic fake text-model provider; tests must not call Workers AI.
- [ ] Add tests for queue claim, lease expiry, retries, approval gating and no-output-on-failure.
- [ ] Add a mapping document for the 14 production agents and project-type routing.
- [ ] Reconcile render-job schema with current staging D1 constraints.
- [ ] Build a mock render provider and verify it rejects missing/invalid approval and missing asset-license metadata.
- [ ] Only after those tests pass, connect a real ComfyUI worker.
- [ ] Do not configure Cron, call the smoke job, deploy, rent GPU, or publish until the relevant cost/operational gate is approved.
