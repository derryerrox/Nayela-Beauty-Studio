import { PGlite } from "@electric-sql/pglite";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const pg = new PGlite();
const a = crypto.randomUUID(),
  b = crypto.randomUUID();
await pg.exec(`create role anon;create role authenticated;create schema auth;
create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,deleted_at timestamptz,banned_until timestamptz,is_anonymous boolean default false);
create function auth.uid() returns uuid language sql as $$select current_setting('app.member_id',true)::uuid$$;
insert into auth.users(id,email,email_confirmed_at) values ('${a}','sales.nayelastudio@gmail.com',now()),('${b}','demo@example.invalid',null);`);
await pg.exec(
  readFileSync("supabase/migrations/20261227000100_nayela_portal.sql", "utf8"),
);
const api = async (op, target = "", content = "", expected = 0) =>
  (
    await pg.query("select public.nayela_portal($1,$2,$3,$4) as value", [
      op,
      target,
      content,
      expected,
    ])
  ).rows[0].value;
const as = async (id) =>
  pg.exec(`reset role; set role authenticated; set app.member_id='${id}';`);
await pg.exec("set role anon");
await assert.rejects(api("request"), /permission denied/);
assert.deepEqual(
  (await pg.query("select public.nayela_published() as v")).rows[0].v,
  {},
);
await as(b);
await assert.rejects(api("request"), /Verified/);
await pg.exec(
  `reset role; update auth.users set email_confirmed_at=now();insert into nayela_private.members select id,email,'owner' from auth.users where id='${a}'`,
);
await as(b);
assert.equal(await api("request"), "pending");
await assert.rejects(api("history", "intro"), /denied/);
await assert.rejects(
  pg.query("select * from nayela_private.members"),
  /permission denied/,
);
await as(a);
await api("approve", b);
await as(b);
await assert.rejects(api("members"), /Owner/);
await assert.rejects(api("approve", b), /Owner/);
for (const k of ["legal", "auth", "phone", "price"])
  await assert.rejects(api("publish", k, "changed content"), /Protected/);
await assert.rejects(api("publish", "hero", "other"), /Invalid/);
await assert.rejects(api("publish", "intro", "<script>"), /Invalid/);
const first = await api("publish", "intro", "A new look");
await assert.rejects(api("publish", "intro", "Stale version"), /Refresh/);
const next = await api("publish", "intro", "Another look", first);
const third = await api("restore", "intro", String(first), next);
assert.equal((await api("history", "intro"))[0].value, "A new look");
await api("restore", "intro", "0", third);
await api("publish", "hero", "6659424");
assert.deepEqual(
  (await pg.query("select public.nayela_published() as v")).rows[0].v,
  { hero: "6659424" },
);
await as(a);
await api("revoke", b);
await as(b);
assert.equal(await api("request"), "revoked");
await assert.rejects(api("publish", "intro", "After revoke"), /denied/);
console.log(
  "Portal SQL permissions, validation, concurrency and revision tests passed",
);
await pg.close();
