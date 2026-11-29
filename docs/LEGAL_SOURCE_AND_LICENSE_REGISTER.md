# Legal Source and License Register — Forgotten AI Studio

Review date: 2026-11-29
Status: research register; no third-party source code, model weights, fonts, music, footage, or datasets have been copied into production by this review.

> This is an engineering due-diligence register, not legal advice or a legal opinion for Pakistan, the United States, or any other jurisdiction. Licenses, model cards, upstream terms, and assets can change. Before distribution or monetized publication, preserve the exact license text and commit/revision used, and obtain qualified legal advice for uncertain cases.

## 1. Decision summary

### Preferred initial stack to evaluate

| Layer | Candidate | Verified terms | Decision |
|---|---|---|---|
| Existing orchestration/control plane | Forgotten AI Studio + isolated staging runner | User-owned project | Keep; do not replace |
| GPU video generation engine | Motion Atlas | MIT application code; Wan 2.2 TI2V 5B model card says Apache-2.0 | First mock/provider architecture reference; real model use subject to exact model and node review |
| Alternative GPU workflow engine | AI Video Studio / ai-video-pipeline | MIT application code; each bundled model has its own terms | Evaluate as an isolated render-engine candidate |
| Editing agent/workflow | FireRed-OpenStoryline | Apache-2.0 code | Evaluate code only; do not copy its bundled media assets without item-level clearance |
| Editing/finishing API | Aftertake | MIT code | Evaluate MCP/editor interface and dependencies before copying |
| Image generation | FLUX.1-schnell | Hugging Face model metadata: Apache-2.0; gated access | Potential candidate after reviewing current model-card access terms and exact files |
| Text-to-speech | Kokoro-82M | Apache-2.0 model card and weights | Preferred first voice candidate; verify chosen voice asset and runtime dependency notices |
| Transcription/subtitles | OpenAI Whisper | MIT code/model repository | Candidate; preserve MIT notice |
| Video mux/render | FFmpeg | LGPL-2.1-or-later by default; optional GPL components change obligations | Use a separately installed/build-identified binary; record configure flags and linked codecs |
| Timeline editing utility | Editly | MIT | Optional utility; dependency and FFmpeg build audit required |

The best legal-first prototype is **Motion Atlas-style provider architecture + Wan 2.2 + Kokoro + Whisper + FFmpeg built without GPL/nonfree options**, with FireRed/Aftertake studied separately. This is not yet an approved or tested integration.

## 2. Repository code licenses

### MIT / Apache-2.0 candidates

1. **Motion Atlas** — https://github.com/OsamaAnsar/motion-atlas
   - Repository LICENSE fetched from GitHub: MIT, copyright notice names Osama Ansar (2026).
   - README describes Next.js/FastAPI, provider interface, mock demo, queue, WebSocket progress, ComfyUI and Wan 2.2.
   - Reuse conditions: retain copyright and MIT permission notice in copies/substantial portions; audit third-party dependencies, UI assets, fonts, sample videos and workflows separately.
   - Current use decision: reference architecture; no source copied yet.

2. **Aftertake** — https://github.com/ItsSNOWMOBILE/aftertake
   - Repository LICENSE fetched from GitHub: MIT, copyright notice names Aftertake contributors (2026).
   - Reuse conditions: preserve MIT notice; audit bundled libraries, media assets, workflows and models independently.
   - Current use decision: inspect MCP/editor/finishing interface; no source copied yet.

3. **AI Video Studio / ai-video-pipeline** — https://github.com/06pratyush/ai-video-pipeline
   - Repository README identifies the application as MIT.
   - Its README explicitly says output rights depend on the selected models and identifies FLUX.1 Kontext dev as non-commercial.
   - Current use decision: candidate GPU render engine only; do not treat its application license as a blanket license for its models, nodes, voices, music or output.

4. **FireRed-OpenStoryline** — https://github.com/FireRedTeam/FireRed-OpenStoryline
   - LICENSE fetched from GitHub: Apache License 2.0; copyright notice names FireRed-OpenStoryline Authors (2026).
   - README describes a human-in-the-loop editing agent, agent skills, style workflows and asset library.
   - README itself warns that its demo's fonts/music/VFX are limited by third-party asset licensing, and that its second-row demonstration uses Xiaohongshu App AI Clip asset library material. README also states AI transitions rely on third-party AIGC video services and may be costly.
   - Current use decision: code/architecture can be evaluated under Apache-2.0; do not copy its resource folder, demo footage, music, fonts, brand assets or proprietary asset-library content unless each item has a separate grant.

5. **OpenAI Whisper** — https://github.com/openai/whisper
   - LICENSE fetched from GitHub: MIT.
   - Current use decision: candidate for transcription/subtitle alignment; preserve MIT notice and check installed dependencies/model download terms.

6. **Editly** — https://github.com/mifi/editly
   - LICENSE fetched from GitHub: MIT.
   - Current use decision: optional timeline/assembly helper, not a full AI video generator. Review its dependency tree and FFmpeg build.

### Copyleft / restricted source-code candidates

7. **ComfyUI** — https://github.com/Comfy-Org/ComfyUI
   - LICENSE fetched from GitHub: GNU GPL version 3.
   - It may be used as a separately operated generation service, but do not copy ComfyUI source into the Forgotten AI Studio codebase or create a combined/distributed product without a GPL compliance review. If distributing ComfyUI or a modified version, meet GPL source, notice and same-license obligations. Mere API interoperability is not automatically the same as incorporating its code; the exact architecture and distribution facts matter.
   - Keep ComfyUI isolated behind an authenticated private network/API. Never expose its raw API publicly.

8. **FlixML Studio** — https://github.com/ortegarod/flixml
   - LICENSE fetched from GitHub: GNU AGPL version 3.
   - README says fresh installs have API-key enforcement disabled by default (`security.require_api_key=false`).
   - Current use decision: architecture reference only. Do not copy or host a modified network-facing version unless AGPL source-offer, notices, security and deployment obligations are deliberately accepted.

9. **Vidia Open Studio** — https://github.com/Vidia-Tools/Vidia-Open-Studio
   - README identifies project code as AGPL-3.0-only and expressly calls out network interaction source-offer requirements for modified versions.
   - Current use decision: architecture reference only under current licensing strategy. Third-party nodes and model weights remain separately licensed.

10. **Nomi** — https://github.com/aqm857886159/Nomi
    - GitHub README says the current project is AGPL-3.0-only since 2026-08-01; releases through v0.18.1 were Apache-2.0 and retain that license.
    - Current use decision: do not copy current code. If a historical release is considered, pin the exact release and verify that release's own LICENSE and all included assets.

## 3. Model-weight and model-use terms

A code license does not automatically license model weights. Record exact repository, revision, model file hashes, model card and accepted terms for every downloaded model.

| Model | Verified model terms | Practical decision |
|---|---|---|
| Wan-AI/Wan2.2-TI2V-5B | Hugging Face model metadata says Apache-2.0 | Preferred video model candidate for legal review; pin exact revision and inspect all auxiliary encoders/VAEs separately |
| hexgrad/Kokoro-82M | Model card says Apache-2.0 for weights | Preferred initial English TTS candidate; voices and runtime dependencies still need separate review |
| black-forest-labs/FLUX.1-schnell | Hugging Face metadata says Apache-2.0; gated repository | Candidate only after accepting current gated terms and checking model card/version |
| black-forest-labs/FLUX.1-dev | Hugging Face metadata says license=other; repository contains a separate FLUX.1-dev license | Do not use for monetized production unless its exact current license explicitly permits the intended use |
| coqui/XTTS-v2 | LICENSE.txt is Coqui Public Model License 1.0.0; explicitly non-commercial only for model and outputs | Exclude from monetized/advertising/client production. Do not confuse the TTS code license with the model-weight license |
| google/gemma-3-4b-it | Google Gemma Terms of Use, not an OSI open-source license | Optional only after reviewing current terms, acceptable-use rules and distribution obligations; prefer Apache-licensed alternatives for simpler compliance |
| Lightricks/LTX-2.5 | LTX-2.x Community License Agreement applies to LTX-2.5; inference/training code is separately Apache-2.0 | Not a blanket Apache model. Under the current agreement, Commercial Entities at annual revenue of at least USD 10m need a paid agreement for commercial use; the agreement also has use restrictions, redistribution rules and derivative/LoRA transfer conditions. Individual monetized creator use should be confirmed with Lightricks before relying on the non-commercial carve-out or publishing revenue-generating output |
| CogVideoX-5B | Repository says code is Apache-2.0 but 5B weights use a separate CogVideoX License; commercial users must register for a basic commercial license | Exclude until commercial registration/terms are checked; CogVideoX-2B has a distinct Apache-2.0 grant according to the project README |

### Model-specific notes

- **Wan 2.2**: the official model repository lists Apache-2.0. The Comfy-Org repackaged model repository also lists Apache-2.0, but each source model and component in a workflow should still be checked independently.
- **Kokoro**: model card says its weights are Apache-licensed. The README lists training-data components with CC BY attribution (including Koniwa CC BY 3.0 and SIWIS CC BY 4.0) and describes a permissive/non-copyrighted training-data policy. Keep the model card and voice metadata with each generated audio asset.
- **XTTS-v2**: the model license states the model and outputs are non-commercial only. This is incompatible with monetized videos, client work, advertising or other revenue-generating use unless a valid separate permission exists. Do not rely on informal forum comments to override the actual license.
- **LTX-2.5**: do not confuse the Apache-2.0 inference code with the separate LTX-2.x Community License for weights. The current license is dated August 11, 2026 and amended November 11, 2026. It contains a USD 10m annual revenue threshold for Commercial Entities, non-commercial-purpose definitions, use-based restrictions, user flow-down terms and special derivative/LoRA transfer provisions. Confirm the intended individual/channel monetization scenario with the licensor before production use.
- **FLUX**: Schnell and dev are not interchangeable. Schnell is listed Apache-2.0 on Hugging Face; dev is marked `other` and has a separate license. Do not use dev for commercial content by assuming Schnell's terms apply.
- **Gemma**: model weights are governed by Google Gemma Terms of Use. The model is described as an open model, not an OSI open-source release. Treat its hosted service, redistribution, acceptable-use and derivative rules as contract terms.

## 4. Audio, video, and third-party runtime components

### FFmpeg

Official legal page: https://www.ffmpeg.org/legal.html

- FFmpeg is LGPL-2.1-or-later by default.
- Optional components and optimizations may be GPL-licensed; enabling them can make the FFmpeg build GPL.
- FFmpeg's own compliance checklist recommends recording exact source/build configuration, providing corresponding source, preserving notices and checking linked libraries. The page specifically warns about GPL libraries such as libx264.
- Implementation gate: choose a known FFmpeg build, record its version, configure flags, enabled codecs and linked libraries; preserve license/source notices. Do not assume every prebuilt binary is LGPL-only.

### TTS runtime and voice files

- Kokoro model weights are Apache-2.0 according to its model card, but a serving package may bundle other licenses. A Kokoro server distribution inspected in this research documents GPL-3.0-or-later components (phonemizer-fork and eSpeak NG) and LGPL-2.1 num2words. If redistributing that container, include the exact notices and corresponding source required by each dependency. Prefer a minimal runtime and generate an SBOM.
- Every individual voice file, reference recording and voice clone must have a documented permission. Do not imitate a real person's voice without authorization. A model license does not give rights to a person's identity, voice, publicity or privacy interests.
- Do not include music, sound effects or fonts from a demo pack merely because the repository code is Apache/MIT.

## 5. Historical research, footage, images, music and fonts

### Preferred asset sources (verify every item page)

1. **Smithsonian Open Access** — https://www.si.edu/openaccess/faq
   - Items marked CC0 can be used commercially without Smithsonian permission or attribution, but third-party rights, privacy, publicity, trademarks and other restrictions can still apply.
   - Do not assume every Smithsonian item is CC0. Items marked “usage conditions apply” are not available for commercial use without prior permission.
   - Do not use Smithsonian marks or logos as if the studio/channel were official.

2. **Library of Congress Free to Use and Reuse** — https://www.loc.gov/free-to-use/
   - Use the curated sets and item pages; verify the specific rights statement.
   - A collection page or government work may contain third-party material with separate copyright or privacy rights. The Library places responsibility for independent rights assessment on the reuser.

3. **Wikimedia Commons** — https://commons.wikimedia.org/wiki/Commons:Reuse
   - Rights differ per file. Verify the original author, license, attribution format, license link, ShareAlike requirement and any non-copyright rights on the individual file page.
   - Commons says it does not warrant that uploader-supplied copyright information is correct. Preserve a screenshot/PDF or metadata snapshot of the file page at acquisition time.

4. **NASA Images and Media Guidelines** — https://www.nasa.gov/nasa-brand-center/images-and-media/
   - U.S. government NASA material is generally not subject to U.S. copyright, but third-party material hosted on NASA pages remains separately protected.
   - NASA insignia/logos, identifiable people, endorsement implications, promotional/merchandise use and other rights have special rules. NASA's general media policy is not a universal blanket license.

5. **YouTube copyright guidance** — https://support.google.com/youtube/answer/2797466
   - YouTube recognizes permission, Creative Commons, public domain and copyright exceptions as possible bases, but none guarantees avoiding a Content ID claim or takedown.
   - Fair use/fair dealing is jurisdiction-specific and must not be treated as a general permission to use movie clips, copyrighted music, book pages or documentaries.

### Content rights rules for the studio

- Facts, dates and ideas are not protected like original prose, photos, film, illustrations or music. Write independent summaries in original language and cite sources; do not reproduce whole books, articles or scripts.
- Public domain is jurisdiction- and term-dependent. A work being old, freely viewable, or on an archive website does not prove it is public domain worldwide.
- CC BY generally requires attribution; CC BY-SA can impose share-alike obligations on adaptations; CC BY-NC is unsuitable for monetized content; CC BY-ND may prohibit adapted/edited derivatives. Do not auto-accept any CC license without matching it to the planned use.
- Music, sound effects, fonts, stock footage, archival scans and photos need item-level provenance and rights records. Keep the original license file/URL, creator, source URL, acquisition date, file hash, allowed uses, attribution text and any expiry/territory restrictions.
- Historical people and events can still involve rights in photographs, film, recordings, surviving persons' likenesses, trademarks, privacy and publicity. A public-domain historical subject does not make every modern photo or film of that subject public domain.
- Do not use “fair use” as the default asset strategy for a monetized channel. Prefer CC0, verified public-domain assets, or licenses that expressly permit the planned use.

## 6. Required license metadata for every asset and model

Before any generation/render job can enter the real GPU queue, its package should record:

- `asset_id`, asset type, original filename, SHA-256
- creator/rightsholder, source URL, acquisition date
- exact license identifier and full license URL
- archived copy/hash of license or rights statement
- allowed purposes: private, educational, monetized, commercial, redistribution
- required attribution and placement text
- derivative/adaptation allowed flag
- ShareAlike, NonCommercial, NoDerivatives and territory/expiry restrictions
- model repository ID, exact revision/commit, file hashes, model license and model-card URL
- code repository ID, exact commit, code license, NOTICE and dependency SBOM
- human review status and reviewer decision
- final output file hash and provenance manifest

Fail closed if a required license field is missing, unknown, expired, non-commercial for a monetized project, or incompatible with the planned use.

## 7. Integration and distribution policy

- Keep MIT/Apache components as separate pinned dependencies or services until their exact files and dependency licenses have been reviewed.
- For Apache-2.0, preserve the license, copyright, NOTICE attributions where supplied, and mark modified files.
- For MIT, preserve copyright and permission notices.
- For GPL/AGPL, do not copy into the proprietary app by accident. Isolate as an independent service only after architecture-specific legal review; if distributing/operating modified AGPL code over a network, assess the source-offer obligations.
- For LGPL FFmpeg, maintain build/source correspondence and verify whether GPL options or libraries were enabled.
- Generate an SBOM (CycloneDX or SPDX) for every container/release; pin dependency versions and scan transitive packages.
- A model's license does not grant rights to its training data, generated likenesses, source recordings, user inputs or the output of third-party APIs.
- Do not claim “all content is copyright free” or “all outputs are legally safe”. Each output needs a provenance manifest and a human rights review.

## 8. Source record and verification links

### GitHub code and license files

- Motion Atlas: https://github.com/OsamaAnsar/motion-atlas
- Aftertake: https://github.com/ItsSNOWMOBILE/aftertake
- AI Video Studio: https://github.com/06pratyush/ai-video-pipeline
- FireRed-OpenStoryline: https://github.com/FireRedTeam/FireRed-OpenStoryline
- ComfyUI LICENSE: https://github.com/Comfy-Org/ComfyUI/blob/master/LICENSE
- FlixML Studio: https://github.com/ortegarod/flixml
- Vidia Open Studio: https://github.com/Vidia-Tools/Vidia-Open-Studio
- Nomi: https://github.com/aqm857886159/Nomi
- Whisper LICENSE: https://github.com/openai/whisper/blob/main/LICENSE
- Editly LICENSE: https://github.com/mifi/editly/blob/master/LICENSE
- LTX-2.x model terms: https://github.com/Lightricks/LTX-2/blob/main/LICENSE-2_x

### Model cards and terms

- Wan 2.2 TI2V 5B: https://huggingface.co/Wan-AI/Wan2.2-TI2V-5B
- Kokoro 82M: https://huggingface.co/hexgrad/Kokoro-82M
- FLUX.1 schnell: https://huggingface.co/black-forest-labs/FLUX.1-schnell
- FLUX.1 dev: https://huggingface.co/black-forest-labs/FLUX.1-dev
- XTTS-v2 license: https://huggingface.co/coqui/XTTS-v2/blob/main/LICENSE.txt
- Gemma terms: https://ai.google.dev/gemma/terms
- LTX-2.5: https://huggingface.co/Lightricks/LTX-2.5

### Official legal/rights pages

- FFmpeg legal: https://www.ffmpeg.org/legal.html
- Smithsonian Open Access FAQ: https://www.si.edu/openaccess/faq
- Smithsonian Terms: https://www.si.edu/termsofuse
- Library of Congress Free to Use: https://www.loc.gov/free-to-use/
- Wikimedia Commons reuse: https://commons.wikimedia.org/wiki/Commons:Reuse
- NASA Media Guidelines: https://www.nasa.gov/nasa-brand-center/images-and-media/
- YouTube Copyright: https://support.google.com/youtube/answer/2797466

## 9. Open legal questions before production

- Confirm whether the user's individual monetized YouTube channel use of LTX-2.5 fits the current license grant and restrictions; seek written clarification from Lightricks if unclear.
- Confirm whether the user's planned publishing/monetization creates a commercial use under any selected model's terms.
- Confirm local Pakistan legal requirements plus relevant target-country copyright, privacy, publicity, consumer and AI disclosure rules.
- Verify each specific stock/archival asset, voice, music and font license at acquisition time.
- Confirm whether the selected remote GPU provider permits the selected model, weights, content type and retention/storage behavior.
- Review the current YouTube monetization/reused-content and synthetic-content disclosure policies before publishing each video; platform policy is separate from copyright permission.

## 10. Current implementation status

- Research and documentation only.
- No third-party code copied.
- No model weights downloaded or deployed.
- No asset packs imported.
- No license acceptance performed on behalf of the user.
- No real GPU job, paid compute, production deployment, publishing or merge to main performed.


## 11. Machine-readable rights gate

The schema `schemas/asset-license-record.v1.schema.json` now defines a versioned record for each software component, model, dataset, image, clip, audio track, font, voice and workflow. It requires provenance, SHA-256 identity, license evidence URL/hash, intended-use flags, and an explicit review status.

The intended runtime rule is fail-closed: only `review.status = approved` may enter a real render package. `pending`, `conditional`, `blocked`, unknown terms, non-commercial-only assets on monetized jobs, or missing evidence must be rejected or held for human review. The schema has been fetched back from the feature branch and parsed successfully as JSON. It has not yet been wired into the Worker or validated with a JSON Schema validator in CI.


## 12. Pakistan law and YouTube publishing checks

### Pakistan copyright framework

- **IPO Pakistan — Copyrights:** https://ipo.gov.pk/index.php/copyrights
- **Pakistan Code — Copyright Ordinance, 1962 (official government PDF):** https://pakistancode.gov.pk/pdffiles/administrator5d255d1f44b50b65d6a3e87a2e0d3fee.pdf
- **WIPO Lex text:** https://www.wipo.int/wipolex/en/legislation/details/3482

IPO Pakistan identifies literary works (including books, journals, lectures and computer programs), artistic works (including photographs, maps, drawings and logos), cinematographic works, and sound recordings/musical works as copyright categories. The Ordinance includes ownership, assignment, terms and government-work provisions. Do not assume that a government-hosted item or an old publication is automatically free for all global reuse; inspect the current law, amendments, source rights statement and third-party components.

### YouTube monetization and AI disclosure

- **YouTube channel monetization policies:** https://support.google.com/youtube/answer/1311392
  - YouTube's policy updated its wording in July 2025 to describe repetitive or mass-produced videos as “inauthentic content”.
  - Highly repetitive template videos, minimally varied slideshows, scraped readings and content without original educational/creative value can be ineligible for monetization.
  - AI assistance is not automatically disqualifying. The finished documentary must still demonstrate original research, commentary, meaningful editing, educational/entertainment value and the creator's contribution.
- **Disclosing altered or synthetic content:** https://support.google.com/youtube/answer/14328491
  - Disclose realistic AI-generated or meaningfully altered scenes, including a realistic event/place that did not happen, or a real person appearing to say/do something they did not.
  - Non-realistic fantasy/animation and routine production assistance generally do not require the same disclosure. The policy examples are not exhaustive.
  - Disclosure by itself does not make a video ineligible for monetization, but repeated failure to disclose can lead to labels or YPP penalties.

### Required Forgotten AI Studio publishing controls

- Add an originality/inauthentic-content review: compare each script and final cut against prior channel videos, flag templated/repetitive narration, repetitive scenes and low-value image slideshows.
- Require human approval of factual sources, final script, rights manifest, AI disclosure decision and upload metadata.
- For photorealistic AI reconstructions of real events/places, create a disclosure reminder and preserve the rationale in the project record.
- Do not automatically publish. The existing owner approval remains mandatory.


### Additional LTX-2.x terms verified from the full agreement

The complete `LICENSE-2_x` text was reviewed through its Attachment A, not just the summary page. Additional conditions materially affect a documentary workflow:

- Outputs must be expressly and intelligibly disclosed as machine-generated in context under Attachment A(5); this may be stricter than YouTube's minimum disclosure trigger.
- The license prohibits non-consensual impersonation/deepfakes, knowingly deceptive false content, harmful personal-data disclosure, and bypassing watermarking/provenance/safety functions.
- It prohibits using LTX-2.x in a product/service that directly competes with Lightricks' commercial offerings without a separate commercial license.
- The license contains export/sanctions representations, New York governing-law/arbitration provisions, termination rights, and an incorporated Acceptable Use Policy that may be updated.
- The agreement says LTX claims no rights in outputs except as set out in the agreement, but the user remains accountable for inputs, outputs and subsequent uses.

Therefore LTX-2.5 is **not the default first model** for this project. Keep it as conditional research-only until the owner confirms the intended individual/YouTube monetization scenario, disclosure placement, competitive-product interpretation and all current Acceptable Use Policy restrictions with Lightricks or qualified counsel. Do not remove or bypass its provenance/safety features.
