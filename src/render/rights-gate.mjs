const SHA256 = /^[a-f0-9]{64}$/i;
const URI = /^https?:\/\//i;

export class RightsGateError extends Error {
  constructor(code, message) {
    super(message);
    this.name = "RightsGateError";
    this.code = code;
  }
}

function requireValue(value, code, message) {
  if (value === undefined || value === null || value === "") {
    throw new RightsGateError(code, message);
  }
}

function validDate(value) {
  return typeof value === "string" && Number.isFinite(Date.parse(value));
}

/**
 * Validates an owner-approved render request and its per-asset rights manifest.
 * This deliberately implements the minimum policy gate needed by the mock
 * worker; it is not a complete JSON Schema 2020-12 validator.
 */
export function validateRenderRequest(job, rightsManifest) {
  if (!job || typeof job !== "object") {
    throw new RightsGateError("INVALID_JOB", "A render job object is required.");
  }

  if (job.approval?.status !== "approved") {
    throw new RightsGateError("RENDER_NOT_APPROVED", "Owner render approval is required.");
  }
  requireValue(job.approval.approval_id, "MISSING_APPROVAL_ID", "Approval record ID is required.");
  requireValue(job.approval.approved_by, "MISSING_APPROVER", "Approver identity is required.");
  if (!validDate(job.approval.approved_at)) {
    throw new RightsGateError("INVALID_APPROVAL_DATE", "A valid approval timestamp is required.");
  }

  if (!Array.isArray(job.assets) || job.assets.length === 0) {
    throw new RightsGateError("MISSING_JOB_ASSETS", "The render job must list at least one asset.");
  }
  if (!Array.isArray(rightsManifest) || rightsManifest.length === 0) {
    throw new RightsGateError("MISSING_RIGHTS_MANIFEST", "A rights manifest is required for every render.");
  }

  const records = new Map();
  for (const record of rightsManifest) {
    if (!record || typeof record.asset_id !== "string" || !record.asset_id) {
      throw new RightsGateError("INVALID_RIGHTS_RECORD", "Every rights record must identify an asset.");
    }
    if (records.has(record.asset_id)) {
      throw new RightsGateError("DUPLICATE_RIGHTS_RECORD", `Duplicate rights record for ${record.asset_id}.`);
    }
    records.set(record.asset_id, record);
  }

  const monetized = job.intended_use?.monetized_content === true;
  for (const asset of job.assets) {
    requireValue(asset?.asset_id, "INVALID_JOB_ASSET", "Every job asset must have an asset_id.");
    const record = records.get(asset.asset_id);
    if (!record) {
      throw new RightsGateError("ASSET_RIGHTS_MISSING", `No rights record for asset ${asset.asset_id}.`);
    }

    if (record.review?.status !== "approved") {
      throw new RightsGateError("RIGHTS_NOT_APPROVED", `Asset ${asset.asset_id} is not approved for use.`);
    }
    requireValue(record.review.reviewer, "MISSING_RIGHTS_REVIEWER", `Asset ${asset.asset_id} has no reviewer.`);
    requireValue(record.review.reason, "MISSING_RIGHTS_REASON", `Asset ${asset.asset_id} has no review rationale.`);
    if (!validDate(record.review.reviewed_at)) {
      throw new RightsGateError("INVALID_RIGHTS_REVIEW_DATE", `Asset ${asset.asset_id} has an invalid review timestamp.`);
    }

    if (!record.origin || !SHA256.test(record.origin.sha256 || "")) {
      throw new RightsGateError("INVALID_ASSET_CHECKSUM", `Asset ${asset.asset_id} requires a valid SHA-256 checksum.`);
    }
    if (!URI.test(record.origin.source_url || "")) {
      throw new RightsGateError("MISSING_ASSET_SOURCE", `Asset ${asset.asset_id} requires a source URL.`);
    }
    if (!record.license || !SHA256.test(record.license.evidence_sha256 || "")) {
      throw new RightsGateError("MISSING_LICENSE_EVIDENCE", `Asset ${asset.asset_id} requires hashed license evidence.`);
    }
    if (!URI.test(record.license.license_url || "")) {
      throw new RightsGateError("MISSING_LICENSE_URL", `Asset ${asset.asset_id} requires a license URL.`);
    }

    if (monetized) {
      if (record.license.non_commercial === true || record.license.commercial_use !== "allowed") {
        throw new RightsGateError("COMMERCIAL_USE_BLOCKED", `Asset ${asset.asset_id} is not approved for monetized content.`);
      }
    } else if (record.license.commercial_use === "not_allowed" && record.intended_use?.private_use !== true) {
      throw new RightsGateError("LICENSE_USE_BLOCKED", `Asset ${asset.asset_id} is not cleared for this use.`);
    }

    if (record.intended_use?.monetized_content !== monetized) {
      throw new RightsGateError("INTENDED_USE_MISMATCH", `Asset ${asset.asset_id} rights record does not match this job.`);
    }
  }

  return {
    valid: true,
    asset_count: job.assets.length,
    monetized,
    approval_id: String(job.approval.approval_id)
  };
}

/**
 * Deterministic development-only provider. It returns metadata, never a fake
 * MP4 file and never calls an external model, GPU, network or paid service.
 */
export class MockRenderProvider {
  async render(job, rightsManifest) {
    const validation = validateRenderRequest(job, rightsManifest);
    return {
      provider: "mock",
      status: "mock_completed",
      job_id: String(job.job_id),
      artifact: {
        kind: "mock_render_descriptor",
        uri: `mock://renders/${encodeURIComponent(String(job.job_id))}`,
        media_created: false
      },
      validation
    };
  }
}
