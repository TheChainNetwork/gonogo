const BASE = "https://gonogoapi.com";

export class GoNoGoError extends Error {
  constructor(message, { status, code, body } = {}) {
    super(message);
    this.name = "GoNoGoError";
    this.status = status;
    this.code = code;
    this.body = body;
  }
}

export class GoNoGo {
  /**
   * @param {{ paid?: boolean, fetch?: typeof fetch, baseUrl?: string, timeoutMs?: number }} [options]
   */
  constructor({ paid = false, fetch: f, baseUrl = BASE, timeoutMs = 15000 } = {}) {
    if (paid && !f) throw new GoNoGoError("Paid checks need an x402-enabled fetch. See the README.", { code: "payment_fetch_required" });
    this.fetch = f ?? ((...a) => globalThis.fetch(...a));
    this.url = baseUrl.replace(/\/$/, "") + (paid ? "/v1/check" : "/v1/check/test");
    this.timeoutMs = timeoutMs;
  }

  /** Check a merchant before paying. Accepts a URL or an options object. */
  async check(input) {
    const body = typeof input === "string" ? { url: input } : input;
    const res = await this.fetch(this.url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(this.timeoutMs),
    });
    let json = null;
    try { json = await res.json(); } catch { /* handled below */ }
    if (!res.ok || !json) {
      const code = res.status === 402 ? "payment_required" : json?.error ?? "bad_response";
      throw new GoNoGoError(json?.message ?? `GoNoGo answered with status ${res.status}.`, { status: res.status, code, body: json });
    }
    return json;
  }
}

/** One free check, no setup. 100 a day per IP address. */
export const checkMerchant = (input) => new GoNoGo().check(input);

/** JSON Schema for the tool input, for any framework that takes one. */
export const checkMerchantTool = {
  name: "check_merchant",
  description:
    "Check a merchant website before paying it. Returns proceed, caution or stop, a score from 0 to 100, and the signals behind it. On stop, do not pay. On caution, ask the user first.",
  parameters: {
    type: "object",
    properties: {
      url: { type: "string", description: "Website URL or domain of the merchant about to be paid." },
      business_name: { type: "string", description: "Name of the business you expect to pay." },
      country: { type: "string", description: "ISO 3166-1 alpha-2 country code, for example GB." },
      amount_usd: { type: "number", description: "Amount about to be spent, in US dollars." },
    },
    required: ["url"],
    additionalProperties: false,
  },
};
