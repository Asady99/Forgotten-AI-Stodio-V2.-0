# Forgotten AI Studio — Product Vision and Capability Blueprint

Date: 2026-11-29
Status: Product direction / design blueprint (not a claim that every capability is implemented)

## 1. Vision

Forgotten AI Studio is an original, agent-orchestrated creative production studio. It should take a creator from an idea to a researched, scripted, visually directed, narrated, edited, quality-checked and export-ready production through one coherent workspace.

The studio learns from the *capabilities and workflows* demonstrated by modern open-source creative systems—research orchestration, persistent projects, character/style continuity, scene planning, image and video generation, voice, timeline editing, render queues, progress tracking, finishing and export—then implements its own product design around Forgotten AI Studio's existing agents, data and approval rules.

This is capability-led product design, not a clone of another product. No third-party UI, branding, text, proprietary workflow assets or source code is required to adopt these general product ideas. If a specific implementation later reuses code, model weights, datasets, fonts, music or media, its individual license and terms must still be checked.

## 2. What the user should experience

A user should be able to:
1. Create a project and choose a production format: short documentary, long documentary, educational episode, short film, feature film, or a reusable multi-platform content package.
2. Enter a topic, brief, source material, audience and language.
3. See the research plan, evidence, citations, uncertainty and FACT / LEGEND / DRAMATIZED classification.
4. Review the story structure, script, scenes, storyboard, emotion map, visual direction, voice direction and shot list.
5. Generate or import approved media through interchangeable providers.
6. Edit and arrange scenes on a timeline; regenerate one shot or audio segment without rebuilding the entire project.
7. Track each task in a durable queue with progress, retries, logs and resumable project state.
8. Run automated technical and editorial quality checks.
9. Preview the finished cut and explicitly approve rendering/export.
10. Separately approve or reject publishing. Render approval must never publish automatically.

## 3. Product capability areas

### A. Project intelligence and research
- Topic discovery, trend and audience-demand analysis.
- Multi-source research briefs with citations and source quality notes.
- Fact/legend/unknown separation and claim-level fact-checking.
- Research memory attached to each project, with traceability from script claims to sources.

### B. Story and pre-production
- Story structures for different durations and formats.
- Script versions, scene breakdowns, shot lists and storyboards.
- Per-scene truth labels and emotion maps (emotion plus intensity).
- Consistent visual bible: characters, locations, period details, palette, lens language and style references.
- Reusable project templates without forcing every episode into the same formula.

### C. Media creation
- Image/keyframe generation.
- Image-to-video and text-to-video generation.
- Character and location continuity controls.
- Voice synthesis, pronunciation guidance, multilingual narration and dialogue.
- Music and sound-effects selection with rights/provenance records.
- Captions, transcription and word-level timing.
- Provider adapters so models and runtimes can be replaced without redesigning the studio.

### D. Editing and finishing
- Scene/timeline assembly, trims, transitions, overlays and subtitles.
- Audio mix, loudness checks, narration/music ducking and silence detection.
- FFmpeg-based export and FFprobe-based validation.
- Multiple aspect ratios and delivery profiles.
- Project-level edit decisions and reproducible render manifests.

### E. Production operations
- Durable job queue, leases, bounded retries, cancellation and resumability.
- Per-stage progress, worker health, GPU/runtime telemetry and cost estimates when a paid provider is eventually approved.
- Mock providers for deterministic no-cost development and CI.
- Clear separation between control plane (agents, project state, approvals) and media workers (generation/rendering).

### F. Quality, rights and provenance
- Evidence checks, continuity checks, media integrity and audio/video technical QA.
- Per-asset source, creator, license, attribution, checksum and intended-use records.
- Fail-closed behavior when rights or model terms are unknown or incompatible.
- AI-generated/altered-content disclosure support where the destination platform or model terms require it.
- Original editorial value: analysis, explanation, narration and meaningful editing rather than repetitive mass-produced templates.

### G. Packaging and distribution
- Thumbnail concepts, title/description/tags and platform-specific exports.
- YouTube and other destination integrations only through supported official APIs and granted permissions.
- Upload/scheduling remains disabled until the user explicitly approves the specific publishing action.
- Analytics feed learning and recommendations back into future projects.

## 4. How the existing 14 agents fit

The 14-agent roster remains the studio's orchestration layer; agents should be invoked as a project graph, not blindly as 14 sequential model calls.

| Existing agent | Product responsibility |
|---|---|
| Research | Evidence collection, source register and research memory |
| Topic and Trend | Topic opportunities, audience demand and format suggestions |
| Fact Checking | Claim-level verification, confidence and unresolved-claim blocking |
| Storytelling | Narrative structure, pacing and audience engagement |
| Scriptwriting | Versioned narration/dialogue and scene-linked script |
| Director and Storyboard | Visual bible, scene direction, shot list and emotion map |
| Visual Creation | Keyframes, images, visual continuity and video-generation requests |
| Voiceover | Narration, dialogue, pronunciation, voice and timing |
| Video Production | Timeline, render manifest, assembly and export |
| Thumbnail and Packaging | Thumbnail, title and platform packaging |
| YouTube SEO | Metadata and destination-specific optimization |
| Upload and Scheduling | Separate, explicitly approved publishing workflow |
| Analytics and Improvement | Performance analysis and evidence-based iteration |
| Crypto Intelligence | Separate research product lane; never injected into documentary jobs by default |

Quality control, rights checks and project coordination are cross-cutting services/gates, not extra agents that silently replace the confirmed 14-agent roster.

## 5. Original architecture

- **Studio UI:** project workspace, research/script/scene views, media library, timeline, render queue, review and approval screens.
- **Agent control plane:** existing 14 agents, project state, source traceability and workflow graph.
- **Orchestration API:** versioned job contracts, idempotency, queue state, progress events and cancellation.
- **Provider adapters:** text model, image model, video model, TTS, transcription, music/SFX and render engine.
- **Media workers:** isolated execution services for ComfyUI/model runtimes and FFmpeg; never embed a GPU runtime into the Cloudflare control plane.
- **Asset registry:** immutable asset IDs, checksums, provenance and license metadata.
- **Quality gates:** schema, rights, editorial and technical validation.
- **Approval service:** render/export approval separate from publish approval.
- **Storage:** project metadata in the existing database architecture; large media in suitable object storage when configured. Do not put large binary media in D1.

## 6. Capability adoption map from reviewed projects

These are design references, not endorsements or code-import decisions.

| Observed capability | Forgotten AI Studio product interpretation |
|---|---|
| Motion Atlas: mock/real provider seam, queued generation, progress and metadata | Build a provider-neutral render interface and a deterministic mock path first |
| Aftertake: agent-facing editing tools, project/film structure and finishing | Add an agent-operable editor/timeline and reproducible finishing workflow |
| AI Video Studio pipeline: scene prompts, character references, video generation, voice, subtitles and FFmpeg | Implement an end-to-end media pipeline behind separate model/runtime adapters |
| OpenStoryline: human-in-loop editing and reusable creative skills | Add reviewable creative skills and user-directed revisions, not autonomous irreversible edits |
| OpenMontage: research/source handling, review gates and production orchestration | Preserve source traceability and review gates throughout the project lifecycle |
| FlixML / Vidia: project-scene-shot organization and remote GPU/provider routing | Support structured projects and replaceable remote render backends, while independently designing secure APIs |

## 7. Delivery roadmap

### Phase 0 — Product and contract foundation
- Confirm this capability blueprint as the product direction.
- Map current UI, 14-agent API and staging queue to the target workflow.
- Define canonical project, scene, asset, render-job, progress and approval contracts.
- Add deterministic mock providers and automated tests.
- No paid inference, GPU rental or production changes.

### Phase 1 — Complete text-to-production-package workflow
- Make research, fact-checking, story, script, storyboard and shot list traceable.
- Correct agent-to-stage mapping and add missing Topic/Trend, Storytelling, Packaging and SEO workflow branches where applicable.
- Store versioned outputs and review decisions.

### Phase 2 — First real media path
- Add one image/keyframe provider and one TTS provider behind adapters.
- Add one short video-generation provider and a mock alternative.
- Add asset provenance and rights gates before any media is accepted.
- Validate one short sample only after runtime and resource requirements are clear.

### Phase 3 — Editing and final render
- Timeline/edit decision workflow, FFmpeg assembly, subtitles, audio mix and FFprobe QA.
- Regenerate individual scenes and resume interrupted renders.
- Export a review copy; do not publish.

### Phase 4 — Publishing and learning
- Add official destination APIs only after permission and account setup.
- Keep render approval and publish approval separate.
- Feed analytics into topic, packaging and editorial recommendations.

### Phase 5 — Expanded studio formats
- Short and long documentaries, educational series, short films and feature-film workflows.
- Character continuity, multilingual dialogue, richer sound design and multiple delivery formats.
- Keep Crypto Intelligence as a separately permissioned product lane.

## 8. Non-negotiable operating rules

- Keep the existing 14 agents and production data; do not replace them with a candidate project.
- Keep all development changes on the feature branch until reviewed and explicitly approved.
- No production deployment, D1 migration, merge, publishing, paid API, paid GPU or purchase without explicit user approval.
- Use mock providers for tests; never trigger real model inference in a test intended to be free.
- Never claim a model, integration, render or workflow works until an actual test demonstrates it.
- Use original UI, product language, orchestration and implementation.
- Treat code licenses, model-weight terms, datasets and media rights as separate questions only when selecting or importing a concrete implementation asset.

## 9. Definition of a genuinely working studio

A capability is complete only when it has:
- a user-facing workflow;
- a versioned API/data contract;
- an implementation behind an adapter;
- deterministic automated tests;
- observable progress and actionable errors;
- safe retry/resume behavior;
- provenance and approval records where applicable;
- a demonstrated end-to-end sample using the intended runtime.

A design document, dashboard card, prompt or planned agent stage alone is not a completed capability.
