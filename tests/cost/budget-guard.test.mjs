import test from "node:test";
import assert from "node:assert/strict";
import { checkBudget } from "../../src/cost/budget-guard.mjs";

const base = { estimateStatus: "known", estimateMicros: 100, rightsApproved: true, limits: { scene: 2000, job: 1000, month: 5000 }, spent: { scene: 100, job: 200, month: 300 } };

test("allows work inside all configured budgets", () => {
  assert.equal(checkBudget(base).allowed, true);
});

test("blocks unknown estimates and unapproved rights", () => {
  assert.equal(checkBudget({ ...base, estimateStatus: "unknown" }).code, "UNKNOWN_OR_INVALID_ESTIMATE");
  assert.equal(checkBudget({ ...base, estimateMicros: null }).code, "UNKNOWN_OR_INVALID_ESTIMATE");
  assert.equal(checkBudget({ ...base, rightsApproved: false }).code, "RIGHTS_NOT_APPROVED");
});

test("blocks over-budget work without owner approval", () => {
  const result = checkBudget({ ...base, estimateMicros: 900 });
  assert.equal(result.allowed, false);
  assert.equal(result.code, "BUDGET_LIMIT_EXCEEDED");
  assert.equal(result.scope, "job");
});

test("accepts a valid owner approval only for the approved exceeded scope", () => {
  const approval = { approved: true, approvedBy: "owner", approvedAt: "2026-11-29T12:00:00Z", scopes: ["job"] };
  const allowed = checkBudget({ ...base, estimateMicros: 900, ownerApproval: approval });
  assert.equal(allowed.allowed, true);
  const denied = checkBudget({ ...base, estimateMicros: 900, ownerApproval: { ...approval, scopes: ["scene"] } });
  assert.equal(denied.code, "BUDGET_LIMIT_EXCEEDED");
});

test("blocks retries beyond the configured maximum", () => {
  assert.equal(checkBudget({ ...base, retryCount: 4, maxRetries: 3 }).code, "RETRY_LIMIT_EXCEEDED");
});

test("requires at least one explicit budget and validates retry configuration", () => {
  assert.equal(checkBudget({ ...base, limits: {} }).code, "MISSING_BUDGET_LIMIT");
  assert.equal(checkBudget({ ...base, retryCount: 1 }).code, "INVALID_RETRY_CONFIG");
});

test("rejects invalid budget configuration and overflow", () => {
  assert.equal(checkBudget({ ...base, limits: { job: -1 } }).code, "INVALID_BUDGET_CONFIG");
  assert.equal(checkBudget({ ...base, estimateMicros: Number.MAX_SAFE_INTEGER, limits: { job: Number.MAX_SAFE_INTEGER }, spent: { job: 1 } }).code, "COST_OVERFLOW");
});
