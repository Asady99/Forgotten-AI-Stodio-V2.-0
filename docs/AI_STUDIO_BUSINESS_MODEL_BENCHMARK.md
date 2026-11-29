# AI Studio Business Model and Workflow Benchmark

Research date: 2026-11-29
Scope: Runway, HeyGen and ElevenLabs. This is a public-product and public-pricing benchmark, not an estimate of their private gross margins.

## Executive finding

The reusable lesson is not that these companies get generation for free. Their public pricing shows metered compute, usage credits, plan tiers and paid API access. Their business advantage is packaging complex capabilities into simple workflows, charging by usage/value, serving different customer segments, and combining multiple capabilities into one product experience.

Forgotten AI Studio should reproduce those *business and product principles* through original code and its existing agent system—not copy their UI, source code, models or brand.

## 1. Runway: workflow orchestration and creative workspace

Public product observations:
- Runway offers a workflow builder combining user inputs, LLM prompt refinement, media-model nodes and outputs.
- Its workflows can combine image/video inputs, prompt instructions, LLM nodes and media generation/editing.
- Public pricing uses credits. The Free tier advertises a one-time 125-credit allowance; paid tiers provide recurring credit bundles and different concurrency/storage/features.
- Runway's current public API terms allow customers to build applications and expose API functionality to end users, subject to terms, user EULA and a prominent Powered by Runway label/link in applicable UI. API use is the permitted path for programmatic applications; automating the consumer web UI is not a substitute.

Sources:
- https://runway.com/workflows
- https://help.runwayml.com/hc/en-us/articles/45763528999699-Introduction-to-Workflows
- https://runway.com/pricing
- https://help.runwayml.com/hc/en-us/articles/15124877443219-How-do-credits-work
- https://runway.com/terms-of-use

Forgotten AI Studio adaptation:
- Create a visualizable workflow graph with inputs, agent/prompt transformation, provider nodes, review gates and outputs.
- Let a scene be regenerated independently; do not rerender an entire film for one failed shot.
- Maintain provider abstraction so local/open models and authorized paid APIs can be switched per task.
- Build a usage ledger and concurrency controls before enabling paid generation.

## 2. HeyGen: productized outcomes and business segmentation

Public product observations:
- HeyGen packages avatar video, voice, translation/localization and video-agent workflows into a simple creator/business product.
- Its public pricing has a Free tier with a small watermarked trial quota, Creator/Pro tiers with credit-based generation, and a Business tier with team, integration and workspace features.
- Its help center describes credits as a shared usage currency across supported generation and asset features.
- Its terms distinguish Free output (personal/non-commercial evaluation) from paid-plan output (commercial use subject to terms). API access has separate pricing/terms and should be evaluated independently.

Sources:
- https://www.heygen.com/pricing
- https://help.heygen.com/en/articles/15125761-heygen-credit-based-pricing-plans-subscriptions-explained
- https://www.heygen.com/terms
- https://www.heygen.com/blog/can-i-use-ai-video-generation-commercially

Forgotten AI Studio adaptation:
- Offer finished production outcomes, not a raw list of models: researched documentary, localized episode, narrated explainer, short-form package.
- Make templates configurable; preserve editorial originality and source evidence.
- Add optional avatar presenter as a separate format, not a default for historical documentary.
- If a commercial service is ever launched, separate customer workspaces, permissions, quotas, consent and billing; do not resell a free-plan output or expose provider credentials.

## 3. ElevenLabs: specialization and usage-metered APIs

Public product observations:
- ElevenLabs groups products into creator-facing audio/video tools, business voice/chat agents, and developer APIs.
- Public API pricing meters text-to-speech by characters, speech-to-text by audio time, and dubbing/music/sound effects by time or generation.
- Its public terms distinguish free non-commercial usage from paid commercial usage.
- API terms are distinct from web-app terms. Some products have extra restrictions; for example, the Music API terms restrict resale/repackaging/API access unless the customer is an authorized reseller. Do not generalize one product's permission to every ElevenLabs product.

Sources:
- https://elevenlabs.io/about
- https://elevenlabs.io/pricing
- https://elevenlabs.io/pricing/api
- https://elevenlabs.io/terms-of-use
- https://elevenlabs.io/elevenapi-terms
- https://elevenlabs.io/use-policy

Forgotten AI Studio adaptation:
- Treat voice, transcription, dubbing and sound as separate provider capabilities with their own budgets and rights.
- Generate narration in approved scene-sized chunks, cache successful outputs and regenerate only changed sections.
- Keep voice identity/consent metadata; never clone a real person's voice without permission.
- Provide a low-cost local/open TTS path where quality and hardware permit, plus an optional paid API adapter only after explicit approval.

## 4. What we can responsibly infer about their economics

Their exact compute cost, margins, negotiated model rates, customer-acquisition costs, churn and profitability are private unless they publish them. Public list prices are not evidence of private unit economics. We should not claim they generate for free or know their profit margin.

What is publicly observable:
- Credits/quotas meter expensive operations and limit unbounded usage.
- Plans segment casual users, high-volume creators, teams and enterprise customers.
- API pricing meters usage dimensions that correlate with compute (characters, minutes, generations).
- Workflows and bundled features make a complex toolchain easier to buy and operate.
- Team administration, collaboration, storage, concurrency, reliability and support can be part of paid value beyond raw generation.

## 5. Forgotten AI Studio's low-cost operating model

### Tier A — free/local-first work
- Research, source indexing, outline, script, fact-check and storyboard use existing agents and low-cost text paths.
- Use deterministic mock providers in CI and development; mock tests must never call a real model.
- Use public-domain/CC0 media where suitable and verify each asset's record.
- Assemble existing footage, stills, motion graphics, captions and narration with FFmpeg before paying for generated video.
- Use short generated clips only for shots where they materially improve the story.

### Tier B — approved real generation
- Provider adapters with per-model cost tables and hard per-job budgets.
- Route each task to the cheapest acceptable model; reserve premium models for selected hero shots.
- Cache by immutable prompt/input/model/version key; do not pay twice for identical successful outputs.
- Generate a low-resolution/short preview first; require approval before expensive final render.
- Track retries and failed generations as cost; cap retries and parallelism.
- Stop automatically at budget limits; no auto top-ups or surprise billing.

### Tier C — future customer service (not active now)
- Sell complete deliverables and workflow value, not unrestricted access to third-party APIs.
- Packages could be priced by finished minute, complexity, language, revisions and turnaround.
- Calculate a minimum viable price using actual measured costs:
  direct inference + storage/egress + render compute + human review/support + payment fees + taxes + contingency.
- Gross contribution per job = customer revenue minus variable direct costs. Do not set prices until actual pilot costs are measured.
- Offer clear quotas, revision limits, delivery formats, licensing and AI-disclosure terms.
- Only use API plans/terms that explicitly allow the intended customer-facing application and distribution. Never share provider API keys or bypass rate/credit limits.

## 6. Proposed original implementation roadmap

1. Add a provider registry: provider, capability, mode (mock/local/API), license/terms reference, cost unit, estimated cost, availability and health.
2. Add a job cost estimator: scenes × expected generations × duration/resolution × model rates + TTS characters + transcription minutes + storage/render overhead.
3. Add budgets: per-scene, per-job and monthly hard caps; approval required to exceed.
4. Add cache and idempotency: reuse completed artifacts when inputs and provider versions are identical.
5. Add routing: choose local/free/low-cost provider by quality threshold, availability, license and budget.
6. Add quality-based selective regeneration: regenerate only failed/low-scoring scenes.
7. Add an owner cost dashboard: estimated vs actual spend, retry waste, cost per finished minute and provider comparison.
8. Only after successful internal pilot, design optional customer plans and test unit economics. No public service launch is implied by this document.

## 7. Safety and approval boundaries

- No paid plan, API, GPU rental, auto-refill, purchase or billing activation without explicit owner approval.
- Free-tier quotas are not a commercial production budget; free plans may prohibit commercial use.
- No consumer web-app browser automation or shared user account/API keys; use official APIs and the specific API agreement.
- Render approval and publish approval remain separate.
- No customer-facing resale/repackaging of an API unless that provider's agreement explicitly permits the proposed use.
- All provider costs and rights must be stored with each generated asset and render job.
- This document is product/business research, not legal, tax or financial advice.

## 8. Current status

This benchmark is a design input only. No Runway, HeyGen or ElevenLabs account was connected, no paid service was activated, no customer plan was launched, and no live generation was run. The next engineering step is to build the provider registry, cost ledger, budget guard and cache as original code in the repository, with mock-only tests first.
