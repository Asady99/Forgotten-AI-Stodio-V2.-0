const CAPABILITIES = new Set(["text","image","video","tts","stt","music","sfx","dubbing","render"]);
const MODES = new Set(["mock","local","api"]);
const STATUSES = new Set(["available","degraded","unavailable"]);
const USES = new Set(["private","public","commercial","client_work"]);
const API_EXPOSURE = new Set(["allowed","conditional","prohibited","not_applicable"]);

export class ProviderRegistryError extends Error {
  constructor(code, message) { super(message); this.name = "ProviderRegistryError"; this.code = code; }
}

function requireText(value, field) {
  if (typeof value !== "string" || !value.trim()) throw new ProviderRegistryError("INVALID_PROVIDER", field + " is required.");
}
function validateProvider(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new ProviderRegistryError("INVALID_PROVIDER", "Provider must be an object.");
  requireText(input.id, "id");
  requireText(input.name, "name");
  if (!MODES.has(input.mode)) throw new ProviderRegistryError("INVALID_MODE", "Provider mode must be mock, local or api.");
  if (!STATUSES.has(input.status)) throw new ProviderRegistryError("INVALID_STATUS", "Provider status is invalid.");
  if (!Array.isArray(input.capabilities) || !input.capabilities.length || input.capabilities.some(x => !CAPABILITIES.has(x))) {
    throw new ProviderRegistryError("INVALID_CAPABILITIES", "At least one supported capability is required.");
  }
  if (!input.rights || typeof input.rights !== "object") throw new ProviderRegistryError("MISSING_RIGHTS", "Provider use rights must be explicit.");
  for (const key of ["private","public","commercial","client_work"]) {
    if (typeof input.rights[key] !== "boolean") throw new ProviderRegistryError("MISSING_RIGHTS", "Provider rights." + key + " must be boolean.");
  }
  if (!API_EXPOSURE.has(input.apiExposure)) throw new ProviderRegistryError("INVALID_API_EXPOSURE", "API exposure must be explicit.");
  if (input.mode === "api" && (!input.terms || typeof input.terms.url !== "string" || !/^https:\/\//i.test(input.terms.url))) {
    throw new ProviderRegistryError("MISSING_TERMS", "API providers require an HTTPS terms reference.");
  }
  const price = input.price;
  if (!price || !["known","unknown"].includes(price.status)) throw new ProviderRegistryError("INVALID_PRICE", "Price status must be known or unknown.");
  if (price.status === "known") {
    requireText(price.unit, "price.unit");
    if (!Number.isSafeInteger(price.microsPerUnit) || price.microsPerUnit < 0) {
      throw new ProviderRegistryError("INVALID_PRICE", "Known prices require a non-negative integer microsPerUnit.");
    }
    if (!["published","measured","assumption","none"].includes(price.basis)) {
      throw new ProviderRegistryError("INVALID_PRICE_BASIS", "Price basis must be published, measured, assumption or none.");
    }
  }
  const qualityScore = input.qualityScore ?? 0;
  if (!Number.isFinite(qualityScore) || qualityScore < 0 || qualityScore > 100) {
    throw new ProviderRegistryError("INVALID_QUALITY", "qualityScore must be between 0 and 100.");
  }
  return Object.freeze({
    ...input,
    id: input.id.trim(),
    name: input.name.trim(),
    capabilities: Object.freeze([...new Set(input.capabilities)]),
    rights: Object.freeze({ ...input.rights }),
    price: Object.freeze({ ...price }),
    terms: input.terms ? Object.freeze({ ...input.terms }) : null,
    qualityScore
  });
}

export class ProviderRegistry {
  #providers = new Map();

  constructor(providers = []) { for (const provider of providers) this.register(provider); }

  register(provider) {
    const item = validateProvider(provider);
    if (this.#providers.has(item.id)) throw new ProviderRegistryError("DUPLICATE_PROVIDER", "Provider id already exists: " + item.id);
    this.#providers.set(item.id, item);
    return item;
  }

  get(id) { return this.#providers.get(id) ?? null; }
  list() { return [...this.#providers.values()]; }

  eligible(criteria = {}) {
    const capability = criteria.capability;
    const intendedUse = criteria.intendedUse ?? "private";
    if (!CAPABILITIES.has(capability)) throw new ProviderRegistryError("INVALID_CAPABILITY", "A supported capability is required.");
    if (!USES.has(intendedUse)) throw new ProviderRegistryError("INVALID_INTENDED_USE", "Intended use is invalid.");
    const allowedModes = criteria.allowedModes ?? ["mock","local"];
    const unit = criteria.unit;
    const minQuality = criteria.minQualityScore ?? 0;
    return this.list().filter(provider =>
      provider.status === "available" &&
      provider.capabilities.includes(capability) &&
      allowedModes.includes(provider.mode) &&
      provider.rights[intendedUse] === true &&
      (provider.mode !== "api" || provider.apiExposure === "allowed") &&
      provider.price.status === "known" &&
      (provider.price.basis !== "assumption" || criteria.allowAssumedPrices === true) &&
      typeof unit === "string" && provider.price.unit === unit &&
      provider.qualityScore >= minQuality
    );
  }

  select(criteria = {}) {
    const candidates = this.eligible(criteria).sort((a,b) =>
      a.price.microsPerUnit - b.price.microsPerUnit || b.qualityScore - a.qualityScore || a.id.localeCompare(b.id)
    );
    return candidates[0] ?? null;
  }
}

export const PROVIDER_CAPABILITIES = Object.freeze([...CAPABILITIES]);
