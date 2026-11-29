# Provider Registry, Cost Ledger and Budget Guard

Status: isolated development module; not connected to a live provider, billing account, Worker or production database.

## Purpose

This is original Forgotten AI Studio infrastructure inspired by the general workflow and cost-control principles observed in creative AI products. It does not copy their code, UI, models or proprietary assets.

## Provider registry

Each provider record declares:
- supported capability: text, image, video, TTS, STT, music, SFX, dubbing or render;
- execution mode: mock, local or API;
- availability and quality score;
- explicit private, public, commercial and client-work permissions;
- API end-user exposure policy;
- pricing status, billing unit, integer micro-USD rate and evidence basis;
- HTTPS terms reference for API providers.

Routing defaults to mock/local modes, requires a known non-assumed unit price, matches billing units exactly, checks intended-use rights and selects the lowest eligible unit rate. Unknown/assumed pricing, conditional API exposure and unavailable providers are excluded unless an explicit development criterion allows an assumed price. A caller must explicitly opt into API mode; no provider is called by this module.

## Cost ledger

Costs use integer micro-USD to avoid floating-point rounding. Estimates, actual usage and adjustments are recorded separately with job/provider/capability/unit metadata. Totals require an explicit entry kind so estimates and actuals cannot accidentally be added together. Unknown rates, mismatched units, invalid quantities and arithmetic overflow fail closed.

## Budget guard

The guard checks scene, job and monthly limits, rights approval and retry caps. Exceeding a configured limit requires a valid owner approval for that exact scope. Missing/invalid estimates and unapproved rights cannot be overridden. This module never buys credits, activates billing, performs inference or contacts a provider.

## Current limitations

- In-memory and deterministic only; persistence and authenticated owner approvals are not wired to D1.
- No provider price is populated from a live catalog or inferred from a free-tier allowance.
- No live provider adapter, model benchmark, image/audio/video generation or FFmpeg render is included.
- Micro-USD is a ledger unit, not a claim that provider billing is actually denominated in micro-USD.
- Provider terms and commercial rights still require per-product and per-model legal review before activation.

## Tests

Run with Node.js 22:

`node --test tests/providers/*.test.mjs tests/cost/*.test.mjs`

The test suite uses local fixtures only and makes no network or billing calls.
