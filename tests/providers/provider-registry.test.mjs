import test from "node:test";
import assert from "node:assert/strict";
import { ProviderRegistry, ProviderRegistryError } from "../../src/providers/provider-registry.mjs";

const provider = (overrides = {}) => ({
  id: "mock-text", name: "Mock Text", mode: "mock", status: "available",
  capabilities: ["text"], rights: { private: true, public: true, commercial: true, client_work: true },
  apiExposure: "not_applicable",
  price: { status: "known", unit: "1k_tokens", microsPerUnit: 0, basis: "none" },
  qualityScore: 70, ...overrides
});

test("registers a provider and returns a safe immutable snapshot", () => {
  const registry = new ProviderRegistry([provider()]);
  assert.equal(registry.get("mock-text").name, "Mock Text");
  assert.ok(Object.isFrozen(registry.get("mock-text")));
  assert.ok(Object.isFrozen(registry.get("mock-text").rights));
});

test("rejects unknown provider mode and missing explicit rights", () => {
  assert.throws(() => new ProviderRegistry([provider({ mode: "free-cloud" })]), { code: "INVALID_MODE" });
  assert.throws(() => new ProviderRegistry([provider({ rights: { private: true } })]), { code: "MISSING_RIGHTS" });
});

test("rejects API provider without HTTPS terms evidence", () => {
  assert.throws(() => new ProviderRegistry([provider({ mode: "api", apiExposure: "allowed" })]), { code: "MISSING_TERMS" });
});

test("does not route unknown-price or assumed-price providers by default", () => {
  const unknown = new ProviderRegistry([provider({ price: { status: "unknown" } })]);
  assert.equal(unknown.select({ capability: "text", intendedUse: "private", unit: "1k_tokens" }), null);
  const assumed = new ProviderRegistry([provider({ price: { status: "known", unit: "1k_tokens", microsPerUnit: 0, basis: "assumption" } })]);
  assert.equal(assumed.select({ capability: "text", intendedUse: "private", unit: "1k_tokens" }), null);
  assert.equal(assumed.select({ capability: "text", intendedUse: "private", unit: "1k_tokens", allowAssumedPrices: true }).id, "mock-text");
});

test("does not route API providers by default or when resale is conditional", () => {
  const api = provider({ id: "api-text", mode: "api", apiExposure: "conditional", terms: { url: "https://example.org/terms" } });
  const registry = new ProviderRegistry([api]);
  assert.equal(registry.select({ capability: "text", intendedUse: "private", unit: "1k_tokens" }), null);
  assert.equal(registry.select({ capability: "text", intendedUse: "private", unit: "1k_tokens", allowedModes: ["api"] }), null);
});

test("selects the cheapest eligible provider with matching units and rights", () => {
  const registry = new ProviderRegistry([
    provider({ id: "higher-cost", price: { status: "known", unit: "1k_tokens", microsPerUnit: 8, basis: "published" } }),
    provider({ id: "lowest-cost", price: { status: "known", unit: "1k_tokens", microsPerUnit: 2, basis: "measured" } }),
    provider({ id: "no-commercial", rights: { private: true, public: true, commercial: false, client_work: false } })
  ]);
  assert.equal(registry.select({ capability: "text", intendedUse: "commercial", unit: "1k_tokens" }).id, "lowest-cost");
});

test("does not compare providers with incompatible billing units", () => {
  const registry = new ProviderRegistry([provider({ price: { status: "known", unit: "characters", microsPerUnit: 1, basis: "published" } })]);
  assert.equal(registry.select({ capability: "text", intendedUse: "private", unit: "minutes" }), null);
});

test("rejects duplicate ids and unsupported capabilities", () => {
  assert.throws(() => new ProviderRegistry([provider(), provider()]), { code: "DUPLICATE_PROVIDER" });
  assert.throws(() => new ProviderRegistry([provider({ capabilities: ["magic"] })]), { code: "INVALID_CAPABILITIES" });
});
