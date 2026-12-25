import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import assert from "node:assert/strict";
let run,
  row,
  deliveries = 0,
  fail = false;
const config = {
  NAYELA_TEST_TOKEN: "mock",
  NAYELA_TEST_PROJECT: "example",
  SUPABASE_URL: "https://example.supabase.co",
  SUPABASE_SERVICE_ROLE_KEY: "mock",
  RESEND_API_KEY: "mock",
  NAYELA_VERIFIED_FROM: "test@example.invalid",
};
const db = {
  upsert(values) {
    row ??= { ...values, notification: "queued", status: "pending" };
    return {};
  },
  select() {
    return this;
  },
  eq() {
    return this;
  },
  single() {
    return { data: row };
  },
  update(values) {
    Object.assign(row, values);
    return { ...this, data: [row] };
  },
};
const source = readFileSync(
  "supabase/functions/nayela-request/index.ts",
  "utf8",
).replace(/^import .*$/m, "");
new Function("Deno", "createClient", "fetch", stripTypeScriptTypes(source))(
  { env: { get: (n) => config[n] }, serve: (f) => (run = f) },
  () => ({ from: () => db }),
  async () => {
    assert.equal(row.notification, "sending");
    deliveries++;
    return Response.json({ id: "mock" }, { status: fail ? 500 : 200 });
  },
);
const sample = {
  reference: crypto.randomUUID(),
  service: 0,
  preference: "sample-am",
};
const send = (fields = {}, token = "mock") =>
  run(
    new Request("http://localhost", {
      method: "POST",
      headers: { "x-test-token": token },
      body: JSON.stringify({ ...sample, ...fields }),
    }),
  );
assert.equal((await send({}, "")).status, 403);
assert.equal((await send({ email: "test@example.invalid" })).status, 400);
assert.equal((await send()).status, 503);
assert.equal(row.notification, "queued");
config.ENABLE_NAYELA_TEST_MAIL = "yes";
assert.equal((await send()).status, 200);
assert.equal(row.notification, "accepted");
assert.equal((await send()).status, 200);
assert.equal((await send({ service: 1 })).status, 409);
assert.equal(deliveries, 1);
row = null;
fail = true;
sample.reference = crypto.randomUUID();
assert.equal((await send()).status, 502);
assert.equal(row.notification, "failed");
assert.equal((await send()).status, 502);
assert.equal(deliveries, 2);
console.log("Mock Edge tests passed");
