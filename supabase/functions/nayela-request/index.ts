import { createClient } from "npm:@supabase/supabase-js@2";
const env = (name: string) => Deno.env.get(name) || "";
const json = (status: number, result: object) =>
  Response.json(result, { status });
Deno.serve(async (req) => {
  if (
    req.method !== "POST" ||
    !env("NAYELA_TEST_TOKEN") ||
    req.headers.get("x-test-token") !== env("NAYELA_TEST_TOKEN")
  )
    return json(403, { error: "Disabled or unauthorized" });
  const url = env("SUPABASE_URL");
  if (
    url !== "https://" + env("NAYELA_TEST_PROJECT") + ".supabase.co" ||
    !env("SUPABASE_SERVICE_ROLE_KEY")
  )
    return json(503, { error: "Check test project" });
  const input = await req.json().catch(() => null);
  if (
    !input ||
    Object.keys(input).sort().join() !== "preference,reference,service" ||
    !Number.isInteger(input.service) ||
    input.service < 0 ||
    input.service > 3 ||
    !["sample-am", "sample-pm"].includes(input.preference) ||
    typeof input.reference !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(
      input.reference,
    )
  )
    return json(400, { error: "Fictional sample only" });
  const db = createClient(url, env("SUPABASE_SERVICE_ROLE_KEY")).from(
    "nayela_requests",
  );
  const { reference, service, preference } = input;
  const { error } = await db.upsert(
    { reference, service, preference },
    { onConflict: "reference", ignoreDuplicates: true },
  );
  if (error) return json(503, { error: "Save failed" });
  const { data: row } = await db.select().eq("reference", reference).single();
  if (!row) return json(503, { error: "Verify save before retry" });
  if (service !== row.service || preference !== row.preference)
    return json(409, { error: "Reference conflict" });
  const state = (notification: string) => ({
    reference,
    status: row.status,
    notification,
  });
  if (row.notification !== "queued")
    return json(
      row.notification === "failed" ? 502 : 200,
      state(row.notification),
    );
  if (
    env("ENABLE_NAYELA_TEST_MAIL") !== "yes" ||
    !env("RESEND_API_KEY") ||
    !env("NAYELA_VERIFIED_FROM")
  )
    return json(503, state("queued"));
  const { data } = await db
    .update({ notification: "sending" })
    .eq("reference", reference)
    .eq("notification", "queued")
    .select();
  if (!data?.length) return json(409, state("check database"));
  let notification = "failed";
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: AbortSignal.timeout(10000),
      headers: {
        Authorization: "Bearer " + env("RESEND_API_KEY"),
        "Content-Type": "application/json",
        "Idempotency-Key": "nayela-" + reference,
      },
      body: JSON.stringify({
        from: env("NAYELA_VERIFIED_FROM"),
        to: ["sales.nayelastudio@gmail.com"],
        subject: "[FICTIONAL TEST] Nayela request " + reference,
        text:
          "No customer or reservation. Pending review: " +
          ["Nails", "Waxing & brows", "Lashes", "Makeup & bridal"][service] +
          " / " +
          preference +
          " / " +
          reference,
      }),
    });
    if (res.ok && (await res.json()).id) notification = "accepted";
  } catch {
    /* Check provider before any manual retry */
  }
  const saved = await db.update({ notification }).eq("reference", reference);
  return saved.error
    ? json(503, state("check provider and database"))
    : json(notification === "accepted" ? 200 : 502, state(notification));
});
