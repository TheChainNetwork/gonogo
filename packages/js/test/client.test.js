import test from "node:test";
import assert from "node:assert/strict";
import { GoNoGo, GoNoGoError, checkMerchantTool } from "../index.js";

const reply = (status, body) => async (url, init) => { reply.last = { url, init }; return new Response(typeof body === "string" ? body : JSON.stringify(body), { status }); };

test("free check posts to the test endpoint", async () => {
  const r = await new GoNoGo({ fetch: reply(200, { verdict: "proceed" }) }).check("example.org");
  assert.equal(r.verdict, "proceed");
  assert.equal(reply.last.url, "https://gonogoapi.com/v1/check/test");
  assert.deepEqual(JSON.parse(reply.last.init.body), { url: "example.org" });
});
test("paid check uses the paid endpoint and needs a payment fetch", async () => {
  await new GoNoGo({ paid: true, fetch: reply(200, { verdict: "stop" }) }).check({ url: "a.org", amount_usd: 5 });
  assert.equal(reply.last.url, "https://gonogoapi.com/v1/check");
  assert.throws(() => new GoNoGo({ paid: true }), (e) => e.code === "payment_fetch_required");
});
test("errors carry status and code", async () => {
  const run = (s, b) => new GoNoGo({ fetch: reply(s, b) }).check("a.org");
  await assert.rejects(run(429, { error: "free_allowance_used", message: "Used." }), (e) => e instanceof GoNoGoError && e.status === 429 && e.code === "free_allowance_used");
  await assert.rejects(run(402, { accepts: [] }), (e) => e.code === "payment_required");
  await assert.rejects(run(200, "<html>"), (e) => e.code === "bad_response");
});
test("tool schema requires url", () => assert.deepEqual(checkMerchantTool.parameters.required, ["url"]));
