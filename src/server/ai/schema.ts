/**
 * A small JSON Schema subset, its builders and a validator — no dependencies.
 *
 * Every model output is validated here before anything stores or shows it,
 * even when the provider promises schema-constrained output. Pure module (no
 * Node built-ins), so the browser can reuse the validator for hand-offs.
 *
 * Length and item caps are enforced here, not sent to the provider (the
 * structured-output endpoint does not accept them): over-long strings are
 * truncated and long lists cut, and the validator reports what it trimmed.
 */
export type Schema =
  | { type: "string"; enum?: readonly string[]; maxLength?: number; description?: string }
  | { type: "integer"; description?: string }
  | { type: "number"; description?: string }
  | { type: "boolean"; description?: string }
  | { type: "array"; items: Schema; maxItems?: number; description?: string }
  | { type: "object"; properties: Record<string, Schema>; required: string[]; additionalProperties: false; description?: string };

export const S = {
  str: (maxLength = 500, description?: string): Schema => ({ type: "string", maxLength, ...(description ? { description } : {}) }),
  oneOf: (values: readonly string[], description?: string): Schema => ({ type: "string", enum: values, ...(description ? { description } : {}) }),
  int: (description?: string): Schema => ({ type: "integer", ...(description ? { description } : {}) }),
  bool: (description?: string): Schema => ({ type: "boolean", ...(description ? { description } : {}) }),
  arr: (items: Schema, maxItems = 20, description?: string): Schema => ({ type: "array", items, maxItems, ...(description ? { description } : {}) }),
  /** Every property is required (the structured-output contract); use "" or [] for "none". */
  obj: (properties: Record<string, Schema>, description?: string): Schema => ({ type: "object", properties, required: Object.keys(properties), additionalProperties: false, ...(description ? { description } : {}) }),
};

/** The schema as sent to the provider: caps removed (enforced locally instead). */
export function toProviderSchema(s: Schema): Record<string, unknown> {
  switch (s.type) {
    case "string":
      return { type: "string", ...(s.enum ? { enum: [...s.enum] } : {}), ...(s.description ? { description: s.description } : {}) };
    case "array":
      return { type: "array", items: toProviderSchema(s.items), ...(s.description ? { description: s.description } : {}) };
    case "object":
      return {
        type: "object",
        properties: Object.fromEntries(Object.entries(s.properties).map(([k, v]) => [k, toProviderSchema(v)])),
        required: s.required,
        additionalProperties: false,
        ...(s.description ? { description: s.description } : {}),
      };
    default:
      return { type: s.type, ...(s.description ? { description: s.description } : {}) };
  }
}

export type Validation<T> = { ok: true; value: T; trimmed: string[] } | { ok: false; errors: string[]; trimmed: string[] };

/** Validate (and trim to caps). Returns a fresh value; the input is not mutated. */
export function validate<T = unknown>(schema: Schema, value: unknown): Validation<T> {
  const errors: string[] = [];
  const trimmed: string[] = [];
  const walk = (s: Schema, v: unknown, path: string): unknown => {
    switch (s.type) {
      case "string": {
        if (typeof v !== "string") {
          errors.push(`${path}: expected a string`);
          return v;
        }
        if (s.enum && !s.enum.includes(v)) {
          errors.push(`${path}: "${v.slice(0, 40)}" is not one of ${s.enum.slice(0, 8).join(", ")}${s.enum.length > 8 ? ", …" : ""}`);
          return v;
        }
        if (s.maxLength && v.length > s.maxLength) {
          trimmed.push(path);
          return v.slice(0, s.maxLength);
        }
        return v;
      }
      case "integer":
        if (typeof v !== "number" || !Number.isInteger(v)) errors.push(`${path}: expected an integer`);
        return v;
      case "number":
        if (typeof v !== "number" || !Number.isFinite(v)) errors.push(`${path}: expected a number`);
        return v;
      case "boolean":
        if (typeof v !== "boolean") errors.push(`${path}: expected true or false`);
        return v;
      case "array": {
        if (!Array.isArray(v)) {
          errors.push(`${path}: expected a list`);
          return v;
        }
        let list = v;
        if (s.maxItems && list.length > s.maxItems) {
          trimmed.push(path);
          list = list.slice(0, s.maxItems);
        }
        return list.map((x, i) => walk(s.items, x, `${path}[${i}]`));
      }
      case "object": {
        if (!v || typeof v !== "object" || Array.isArray(v)) {
          errors.push(`${path}: expected an object`);
          return v;
        }
        const o = v as Record<string, unknown>;
        const out: Record<string, unknown> = {};
        for (const k of Object.keys(o)) if (!(k in s.properties)) errors.push(`${path}.${k}: unexpected field`);
        for (const k of s.required) if (!(k in o)) errors.push(`${path}.${k}: missing`);
        for (const [k, sub] of Object.entries(s.properties)) if (k in o) out[k] = walk(sub, o[k], `${path}.${k}`);
        return out;
      }
    }
  };
  const value2 = walk(schema, value, "$");
  if (errors.length) return { ok: false, errors: errors.slice(0, 25), trimmed };
  return { ok: true, value: value2 as T, trimmed };
}

/** Every string in a value, with its path (for content checks such as "no prices"). */
export function strings(v: unknown, path = "$", out: { path: string; text: string }[] = []): { path: string; text: string }[] {
  if (typeof v === "string") out.push({ path, text: v });
  else if (Array.isArray(v)) v.forEach((x, i) => strings(x, `${path}[${i}]`, out));
  else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) strings(x, `${path}.${k}`, out);
  return out;
}

/** Currency amounts, commitments and legal promises a model must never produce for us. */
const MONEY = /(?:[$€£¥]\s?\d)|(?:\b\d[\d,.]*\s?(?:k|m)?\s?(?:usd|eur|gbp|dollars|euros|pounds)\b)/i;
const PROMISE = /\bguarantee[ds]?\b|\bwarrant(?:y|ies)\b|\bindemnif|\bliabilit(?:y|ies)\b/i;

/** `promisesAllowedAt` exempts paths where naming a guarantee is a refusal (e.g. a proposal's exclusions). */
export function contentProblems(v: unknown, opts: { money?: boolean; promises?: boolean; promisesAllowedAt?: RegExp } = {}): string[] {
  const p: string[] = [];
  for (const s of strings(v)) {
    if (opts.money !== false && MONEY.test(s.text)) p.push(`${s.path}: contains a price or currency amount`);
    if (opts.promises !== false && PROMISE.test(s.text) && !opts.promisesAllowedAt?.test(s.path)) p.push(`${s.path}: contains a guarantee, warranty or legal term`);
  }
  return p.slice(0, 10);
}
