export class CostLedgerError extends Error {
  constructor(code, message) { super(message); this.name = "CostLedgerError"; this.code = code; }
}

export function estimateCostMicros(provider, quantity, unit) {
  if (!provider || provider.price?.status !== "known") {
    throw new CostLedgerError("UNKNOWN_PRICE", "Cannot estimate cost when provider pricing is unknown.");
  }
  if (provider.price.unit !== unit) throw new CostLedgerError("UNIT_MISMATCH", "Usage unit does not match provider pricing unit.");
  if (!Number.isSafeInteger(quantity) || quantity < 0) throw new CostLedgerError("INVALID_QUANTITY", "Quantity must be a non-negative safe integer.");
  const amount = provider.price.microsPerUnit * quantity;
  if (!Number.isSafeInteger(amount)) throw new CostLedgerError("COST_OVERFLOW", "Estimated cost exceeds safe integer range.");
  return amount;
}

function validateEntry(entry) {
  if (!entry || typeof entry !== "object" || Array.isArray(entry)) throw new CostLedgerError("INVALID_ENTRY", "Ledger entry must be an object.");
  for (const key of ["jobId","providerId","capability","unit"]) {
    if (typeof entry[key] !== "string" || !entry[key].trim()) throw new CostLedgerError("INVALID_ENTRY", key + " is required.");
  }
  if (!Number.isSafeInteger(entry.amountMicros) || entry.amountMicros < 0) throw new CostLedgerError("INVALID_AMOUNT", "amountMicros must be a non-negative safe integer.");
  if (!["estimate","actual","adjustment"].includes(entry.kind)) throw new CostLedgerError("INVALID_KIND", "Ledger kind must be estimate, actual or adjustment.");
  return Object.freeze({ ...entry, recordedAt: entry.recordedAt ?? new Date().toISOString() });
}

export class CostLedger {
  #entries = [];
  constructor(entries = []) { for (const entry of entries) this.record(entry); }

  record(entry) {
    const safe = validateEntry(entry);
    this.#entries.push(safe);
    return safe;
  }

  entries(filters = {}) {
    return this.#entries.filter(entry =>
      (!filters.jobId || entry.jobId === filters.jobId) &&
      (!filters.providerId || entry.providerId === filters.providerId) &&
      (!filters.kind || entry.kind === filters.kind)
    );
  }

  totalMicros(filters = {}) {
    if (!filters.kind || !["estimate","actual","adjustment"].includes(filters.kind)) {
      throw new CostLedgerError("KIND_REQUIRED", "Specify estimate, actual or adjustment; do not combine estimates and actuals.");
    }
    const total = this.entries(filters).reduce((sum, entry) => sum + entry.amountMicros, 0);
    if (!Number.isSafeInteger(total)) throw new CostLedgerError("COST_OVERFLOW", "Ledger total exceeds safe integer range.");
    return total;
  }

  summary(jobId) {
    const entries = this.entries({ jobId });
    return {
      jobId,
      entryCount: entries.length,
      estimatedMicros: this.totalMicros({ jobId, kind: "estimate" }),
      actualMicros: this.totalMicros({ jobId, kind: "actual" }),
      adjustmentMicros: this.totalMicros({ jobId, kind: "adjustment" })
    };
  }
}
