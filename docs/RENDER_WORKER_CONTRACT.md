# Render Worker Contract v1.0

## Purpose

This is the boundary between Forgotten AI Studio's existing 14-agent control plane and a separately hosted GPU render worker. The control plane remains responsible for research, source citations, fact-checking, script creation, scene planning, user approvals, and publishing decisions. The worker only renders an approved production package.

## Required safety rules

- A worker must reject any job unless `approval.status` is `approved` and the approval record is present.
- A render approval is not permission to publish. Publishing requires a separate owner approval in the control plane.
- Do not put API keys, Cloudflare tokens, GPU-provider credentials, or other secrets in a job payload.
- Do not download models, voices, fonts, music, images, or footage unless their source and license are recorded.
- The worker must reject an asset if its license is missing or incompatible with the requested use.
- The worker must report progress and a final artifact reference; it must not publish to YouTube or another platform.
- The worker must validate the output with FFprobe and check video dimensions, duration, audio stream, subtitle timing, and non-empty output.
- Jobs must be idempotent by `job_id`; retries must not create duplicate final records.

## Payload

The canonical JSON Schema is `schemas/render-job.v1.schema.json`.

The payload includes:
- project and job identity;
- explicit owner approval of the render package;
- script, source references, scene prompts and truth labels;
- emotion name and intensity for every scene;
- output resolution, aspect ratio, frame rate and container;
- per-asset license and attribution metadata;
- optional render preferences and callback URLs.

## Planned worker lifecycle

1. `queued`
2. `validating`
3. `preparing_assets`
4. `voice_generation`
5. `keyframe_generation`
6. `video_generation`
7. `music_and_subtitles`
8. `assembly`
9. `quality_review`
10. `completed` or `failed`

Every state transition should include a timestamp and a bounded error code/message. Never include secrets in logs.

## Initial implementation boundary

The first worker adapter will be disabled by default and tested against a mock worker. A real GPU rental is not to be started until the user explicitly approves the provider, GPU class, spending limit and billing period.
