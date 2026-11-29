function validLimit(value) { return Number.isSafeInteger(value) && value >= 0; }
function validApproval(approval, scope) {
  return approval?.approved === true &&
    typeof approval.approvedBy === "string" && approval.approvedBy.trim().length > 0 &&
    typeof approval.approvedAt === "string" && Number.isFinite(Date.parse(approval.approvedAt)) &&
    Array.isArray(approval.scopes) && approval.scopes.includes(scope);
}

/**
 * Fail-closed budget decision. Values are integer micro-USD; this module never
 * initiates billing, purchases credits or contacts a provider.
 */
export function checkBudget(input = {}) {
  if (!Number.isSafeInteger(input.estimateMicros) || input.estimateMicros < 0) {
    return { allowed: false, code: "UNKNOWN_OR_INVALID_ESTIMATE", reason: "A known non-negative estimate is required." };
  }
  if (input.rightsApproved !== true) return { allowed: false, code: "RIGHTS_NOT_APPROVED", reason: "Asset and model rights must be approved before spend." };
  if (Number.isSafeInteger(input.retryCount) && Number.isSafeInteger(input.maxRetries) && input.retryCount > input.maxRetries) {
    return { allowed: false, code: "RETRY_LIMIT_EXCEEDED", reason: "The configured retry limit has been exceeded." };
  }
  const scopes = ["scene","job","month"];
  for (const scope of scopes) {
    const limit = input.limits?.[scope];
    if (limit === undefined) continue;
    const spent = input.spent?.[scope] ?? 0;
    if (!validLimit(limit) || !validLimit(spent)) {
      return { allowed: false, code: "INVALID_BUDGET_CONFIG", scope, reason: "Budget limits and spend must be non-negative safe integers." };
    }
    const projected = spent + input.estimateMicros;
    if (!Number.isSafeInteger(projected)) return { allowed: false, code: "COST_OVERFLOW", scope, reason: "Projected spend exceeds safe integer range." };
    if (projected > limit && !validApproval(input.ownerApproval, scope)) {
      return { allowed: false, code: "BUDGET_LIMIT_EXCEEDED", scope, projectedMicros: projected, limitMicros: limit, reason: "Owner approval for this budget scope is required." };
    }
  }
  return { allowed: true, code: "BUDGET_APPROVED", projectedMicros: input.estimateMicros };
}
