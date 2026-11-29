import test from "node:test";
import assert from "node:assert/strict";
import { CostLedger, CostLedgerError, estimateCostMicros } from "../../src/cost/cost-ledger.mjs";

const provider = { id: "tts-demo", price: { status: "known", unit: "characters", microsPerUnit: 3 } };

test("estimates cost using integer micro-USD", () => {
  assert.equal(estimateCostMicros(provider, 1000, "characters"), 3000);
});

test("fails closed for unknown price, invalid quantity and unit mismatch", () => {
  assert.throws(() => estimateCostMicros({ price: { status: "unknown" } }, 1, "characters"), { code: "UNKNOWN_PRICE" });
  assert.throws(() => estimateCostMicros(provider, 2, "minutes"), { code: "UNIT_MISMATCH" });
  assert.throws(() => estimateCostMicros(provider, -1, "characters"), { code: "INVALID_QUANTITY" });
});

test("records estimates and actuals separately by job", () => {
  const ledger = new CostLedger();
  ledger.record({ jobId: "job-1", providerId: "tts-demo", capability: "tts", unit: "characters", amountMicros: 3000, kind: "estimate" });
  ledger.record({ jobId: "job-1", providerId: "tts-demo", capability: "tts", unit: "characters", amountMicros: 2800, kind: "actual" });
  ledger.record({ jobId: "job-2", providerId: "tts-demo", capability: "tts", unit: "characters", amountMicros: 100, kind: "actual" });
  assert.deepEqual(ledger.summary("job-1"), { jobId: "job-1", entryCount: 2, estimatedMicros: 3000, actualMicros: 2800, adjustmentMicros: 0 });
  assert.equal(ledger.totalMicros({ jobId: "job-2", kind: "actual" }), 100);
  assert.throws(() => ledger.totalMicros({ jobId: "job-1" }), { code: "KIND_REQUIRED" });
});

test("rejects invalid or unsafe ledger entries", () => {
  const ledger = new CostLedger();
  assert.throws(() => ledger.record({ jobId: "job", providerId: "p", capability: "tts", unit: "characters", amountMicros: -1, kind: "actual" }), { code: "INVALID_AMOUNT" });
});
