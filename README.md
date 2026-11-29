# Forgotten AI Studio V2.0

An original, agent-orchestrated creative production studio for researched documentaries, educational content and cinematic video projects.

## Vision

Turn an idea into a complete, evidence-backed production: research, fact-checking, story, script, storyboard, visual and voice generation, editing, quality review and export—inside one connected workspace.

We study the capabilities and workflows demonstrated by modern creative tools and models, then build our own product experience and architecture around the existing Forgotten AI Studio agents. This is capability-inspired product design, not a clone or a code-copy project.

## Core capabilities

- Research with citations, source traceability and FACT / LEGEND / DRAMATIZED labels
- Topic discovery, storytelling, scripts, storyboards, shot lists and emotion maps
- Image, video, voice, transcription, subtitles, music and sound-effects provider adapters
- Character/style continuity, project media library and scene-level regeneration
- Durable production queue, progress tracking, retries and resumable jobs
- Timeline editing, FFmpeg assembly, technical and editorial quality checks
- Rights/provenance records for imported and generated assets
- Thumbnails, platform packaging, export and analytics feedback
- Separate owner approvals for rendering and publishing

## Existing agent control plane

The existing 14-agent roster remains central: Research; Topic and Trend; Fact Checking; Storytelling; Scriptwriting; Director and Storyboard; Visual Creation; Voiceover; Video Production; Thumbnail and Packaging; YouTube SEO; Upload and Scheduling; Analytics and Improvement; Crypto Intelligence.

Agents are orchestrated as a project workflow graph. Crypto Intelligence remains a separate product lane and is not automatically included in documentary jobs.

## Architecture direction

- Keep the agent/control plane separate from media-generation and render workers.
- Use replaceable adapters for text, image, video, voice, transcription and rendering providers.
- Use deterministic mock providers for free development and automated tests.
- Keep large media in suitable object storage, not in D1.
- Require traceable sources, asset provenance and explicit approval gates.

## Safety and operating rules

- Rendering approval is not publishing approval.
- No publishing without explicit owner approval.
- No production deployment, D1 migration, merge, paid API, GPU rental or purchase without explicit approval.
- Do not claim a capability is implemented until automated tests and a real sample demonstrate it.
- Code, model weights, datasets and media assets are evaluated separately when a concrete implementation is selected.

## Product blueprint

See [Product Vision and Capability Blueprint](docs/PRODUCT_VISION_AND_CAPABILITY_BLUEPRINT.md) for the full capability map, architecture, candidate-project capability mapping and phased roadmap.

## Project status

Development in progress. The blueprint describes the target product; it does not imply that every listed capability is currently implemented.

## Version

V2.0 — Forgotten-AI-Stodio-V2.-0
