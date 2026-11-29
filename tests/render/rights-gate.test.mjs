import test from "node:test";
import assert from "node:assert/strict";
import { MockRenderProvider, RightsGateError, validateRenderRequest } from "../../src/render/rights-gate.mjs";

const hash = "a".repeat(64);
const now = "2026-11-29T12:00:00.000Z";

function fixture(overrides = {}) {
  const job = {
    job_id: "mock-job-0001",
    approval: { status: "approved", approval_id: "approval-1", approved_by: "owner", approved_at: now },
    intended_use: { monetized_content: true },
    assets: [{ asset_id: "asset-1" }]
  };
  const rights = [{
    asset_id: "asset-1",
    origin: { source_url: "https://example.org/asset", sha256: hash },
    license: {
      license_url: "https://example.org/license",
      evidence_sha256: hash,
      identifier: "MIT",
      commercial_use: "allowed",
      non_commercial: false
    },
    intended_use: { private_use: true, public_release: true, monetized_content: true, client_work: false },
    review: { status: "approved", reviewed_at: now, reviewer: "owner", reason: "Verified test fixture" }
  }];
  return { job: { ...job, ...overrides.job }, rights: overrides.rights ?? rights };
}

test("accepts an owner-approved job with approved commercial rights", () => {
  const { job, rights } = fixture();
  assert.equal(validateRenderRequest(job, rights).valid, true);
});

test("rejects render jobs without owner approval", () => {
  const { job, rights } = fixture({ job: { approval: { status: "pending" } } });
  assert.throws(() => validateRenderRequest(job, rights), { code: "RENDER_NOT_APPROVED" });
});

test("rejects missing rights manifest", () => {
  const { job } = fixture();
  assert.throws(() => validateRenderRequest(job, []), { code: "MISSING_RIGHTS_MANIFEST" });
});

test("rejects assets without a matching rights record", () => {
  const { job, rights } = fixture({ rights: [{ asset_id: "different-asset" }] });
  assert.throws(() => validateRenderRequest(job, rights), { code: "ASSET_RIGHTS_MISSING" });
});

test("rejects pending rights review", () => {
  const { job, rights } = fixture();
  rights[0].review.status = "pending";
  assert.throws(() => validateRenderRequest(job, rights), { code: "RIGHTS_NOT_APPROVED" });
});

test("rejects missing asset checksum", () => {
  const { job, rights } = fixture();
  rights[0].origin.sha256 = "";
  assert.throws(() => validateRenderRequest(job, rights), { code: "INVALID_ASSET_CHECKSUM" });
});

test("rejects missing license evidence hash", () => {
  const { job, rights } = fixture();
  rights[0].license.evidence_sha256 = "";
  assert.throws(() => validateRenderRequest(job, rights), { code: "MISSING_LICENSE_EVIDENCE" });
});

test("rejects non-commercial model/asset for monetized work", () => {
  const { job, rights } = fixture();
  rights[0].license.non_commercial = true;
  assert.throws(() => validateRenderRequest(job, rights), { code: "COMMERCIAL_USE_BLOCKED" });
});

test("rejects conditional or unknown commercial permission for monetized work", () => {
  const { job, rights } = fixture();
  rights[0].license.commercial_use = "conditional";
  assert.throws(() => validateRenderRequest(job, rights), { code: "COMMERCIAL_USE_BLOCKED" });
});

test("rejects mismatch between job use and asset rights record", () => {
  const { job, rights } = fixture();
  rights[0].intended_use.monetized_content = false;
  assert.throws(() => validateRenderRequest(job, rights), { code: "INTENDED_USE_MISMATCH" });
});

test("mock provider returns a descriptor and never claims to create media", async () => {
  const { job, rights } = fixture();
  const result = await new MockRenderProvider().render(job, rights);
  assert.equal(result.status, "mock_completed");
  assert.equal(result.artifact.media_created, false);
  assert.equal(result.artifact.kind, "mock_render_descriptor");
});

test("typed gate errors expose stable machine-readable codes", () => {
  const { job, rights } = fixture({ job: { approval: { status: "rejected" } } });
  assert.throws(() => validateRenderRequest(job, rights), error => {
    assert.ok(error instanceof RightsGateError);
    assert.equal(error.code, "RENDER_NOT_APPROVED");
    return true;
  });
});
