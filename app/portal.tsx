"use client";
import { useEffect, useRef, useState } from "react";
import { Theme, magnet } from "./effects";
import Image from "next/image";
import type { SupabaseClient } from "@supabase/supabase-js";
const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
const url = "https://jtqxvaeamfpfefeevzaw.supabase.co";
const key = process.env.NEXT_PUBLIC_NAYELA_KEY || "";
const active = Boolean(key && process.env.NEXT_PUBLIC_PORTAL === "enabled");
const setup = Boolean(key && process.env.NEXT_PUBLIC_PORTAL === "setup");
export const library: Record<string, string> = {
  "6659424": "Precision brush applying a red lip",
  "2698021": "Glossy red manicure with gold rings",
  "6954108": "Blending makeup along the cheekbone",
  "20333494": "Bronze eye makeup and natural curls",
  "6954112": "Choosing shades from a makeup palette",
  "6954109": "Applying makeup at a vanity",
};
export const defaults: Record<string, string> = {
  intro: "Nails, brows, lashes and makeup for everyday looks and wedding days.",
  about:
    "Nayela Beauty Studio brings nail care, waxing, brow shaping, lashes and makeup together in Mombasa. Bring a shade you love or a photo of the look you have in mind.",
  galleryIntro: "These are editorial examples.",
  hero: "20333494",
  serviceImage: "2698021",
  photo0: "6659424",
  photo1: "2698021",
  photo2: "6954108",
  photo3: "20333494",
  photo4: "6954112",
  photo5: "6954109",
};
const labels: Record<string, string> = {
  intro: "Welcome text",
  about: "About the studio",
  galleryIntro: "Gallery introduction",
  hero: "Hero photograph",
  serviceImage: "Services photograph",
};
const limits: Record<string, number> = {
  intro: 130,
  about: 420,
  galleryIntro: 150,
};
export function useContent() {
  const [content, set] = useState<Record<string, string>>({});
  useEffect(() => {
    if (!active) return;
    const load = () =>
      fetch(url + "/rest/v1/rpc/nayela_published", {
        method: "POST",
        headers: { apikey: key, "Content-Type": "application/json" },
        body: "{}",
      })
        .then(async (r) => {
          if (r.ok) {
            const values = await r.json();
            set(
              Object.fromEntries(
                Object.entries<string>(values).filter(
                  ([k, v]) =>
                    Object.hasOwn(defaults, k) &&
                    typeof v === "string" &&
                    (limits[k] || Object.hasOwn(library, v)),
                ),
              ),
            );
          }
        })
        .catch(() => {});
    load();
    window.addEventListener("nayela-publish", load);
    return () => window.removeEventListener("nayela-publish", load);
  }, []);
  return content;
}
type Revision = { version: number; value: string | null; changed: string };
type Member = { id: string; mailbox: string; access: string };
function Editor({ db, owner }: { db: SupabaseClient; owner: boolean }) {
  const [slot, choose] = useState("intro"),
    [value, set] = useState(""),
    [history, list] = useState<Revision[]>([]),
    [members, show] = useState<Member[]>([]),
    [note, say] = useState(""),
    [busy, wait] = useState(true);
  const cap = limits[slot];
  const valid = cap
    ? value.trim().length >= 8 &&
      value.length <= cap &&
      !/[<>@\p{Cc}]|https?:|www\./iu.test(value)
    : Object.hasOwn(library, value);
  async function command(op: string, target = slot, content = "") {
    wait(true);
    say("");
    try {
      const rpc = async (operation: string) => {
        const { data, error } = await db.rpc("nayela_portal", {
          op: operation,
          target,
          content,
          expected: history[0]?.version || 0,
        });
        if (error) throw error;
        return data;
      };
      if (["approve", "revoke", "members"].includes(op)) {
        show(await rpc(op));
        say("Access list updated.");
        return;
      }
      if (op !== "history") {
        await rpc(op);
        window.dispatchEvent(new Event("nayela-publish"));
        say("Published.");
      }
      const rows: Revision[] = await rpc("history");
      list(rows);
      set(rows[0]?.value ?? defaults[target]);
      choose(target);
      if (owner && op === "history") {
        const { data, error } = await db.rpc("nayela_portal", {
          op: "members",
        });
        if (!error) show(data);
      }
    } catch {
      say(
        "Could not verify the change. Refresh history and check your access.",
      );
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    const timer = setTimeout(() => void command("history"), 0);
    return () => clearTimeout(timer);
    // Only load the initial slot on mount. Other updates follow explicit actions.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="editor">
      <h1>Studio editor</h1>
      <div className="desk">
        <fieldset disabled={busy}>
          <label>
            Website content
            <select
              value={slot}
              onChange={(e) => command("history", e.target.value)}
            >
              {Object.keys(defaults).map((k) => (
                <option key={k} value={k}>
                  {labels[k] || "Gallery photo " + (+k.slice(-1) + 1)}
                </option>
              ))}
            </select>
          </label>
          {cap ? (
            <label>
              Text · 8–{cap} characters
              <textarea
                rows={5}
                maxLength={cap}
                value={value}
                onChange={(e) => set(e.target.value)}
              />
            </label>
          ) : (
            <div className="choices">
              {Object.entries(library).map(([id, alt]) => (
                <button
                  key={id}
                  aria-pressed={id === value}
                  onClick={() => set(id)}
                >
                  <Image
                    width={120}
                    height={100}
                    src={base + "/" + id + ".jpg"}
                    alt={alt}
                  />
                </button>
              ))}
            </div>
          )}
          <button
            disabled={!valid || value === (history[0]?.value ?? defaults[slot])}
            onClick={() => command("publish", slot, value.trim())}
          >
            Publish
          </button>
          <button
            disabled={!history.length}
            onClick={() =>
              command("restore", slot, String(history[1]?.version || 0))
            }
          >
            Undo
          </button>
          <button onClick={() => command("history")}>Refresh</button>
          <p role="status">{note}</p>
        </fieldset>
        <fieldset disabled={busy}>
          <details open>
            <summary>Version history</summary>
            {history.slice(1).map((r) => (
              <div key={r.version}>
                {new Date(r.changed).toLocaleString()} ·{" "}
                {library[r.value || ""] || r.value || "Original"}{" "}
                <button
                  onClick={() => command("restore", slot, String(r.version))}
                >
                  Restore
                </button>
              </div>
            ))}
            <button onClick={() => command("restore", slot, "0")}>
              Restore original
            </button>
          </details>
          {owner && (
            <details open>
              <summary>Partner access</summary>
              {members.length === 0 && "No requests."}
              {members.map((m) => (
                <div key={m.id}>
                  {m.mailbox} · {m.access}
                  {m.access !== "approved" && (
                    <button onClick={() => command("approve", m.id)}>
                      Approve
                    </button>
                  )}
                  {m.access !== "revoked" && (
                    <button onClick={() => command("revoke", m.id)}>
                      Revoke
                    </button>
                  )}
                </div>
              ))}
            </details>
          )}
        </fieldset>
      </div>
    </div>
  );
}
function Access() {
  const [signup, tab] = useState(setup),
    [eye, see] = useState(false),
    [pass, change] = useState(""),
    [repeat, match] = useState(""),
    [message, say] = useState(""),
    [busy, wait] = useState(false);
  const [session, grant] = useState<{
    db: SupabaseClient;
    owner: boolean;
  } | null>(null);
  const checks: [string, boolean][] = [
    ["8 or more characters", Array.from(pass).length >= 8],
    ["Uppercase and lowercase", /[A-Z]/.test(pass) && /[a-z]/.test(pass)],
    ["Number and symbol", /\d/.test(pass) && /[^a-zA-Z0-9\s]/.test(pass)],
    ["Passwords match", !!pass && pass === repeat],
  ];
  if (session)
    return (
      <>
        <div className="success" role="status" aria-label="Authorized">
          ✓
        </div>
        <Editor {...session} />
        <button
          onClick={() => {
            tab(false);
            void session.db.auth.signOut({ scope: "local" });
            grant(null);
          }}
        >
          Sign out
        </button>
      </>
    );
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    wait(true);
    say("");
    const email = String(new FormData(e.currentTarget).get("email"))
      .trim()
      .toLowerCase();
    try {
      const { createClient } = await import("@supabase/supabase-js");
      const db = createClient(url, key, {
        auth: {
          persistSession: false,
          detectSessionInUrl: false,
          autoRefreshToken: false,
        },
      });
      if (signup) {
        if (!checks.every((c) => c[1])) return;
        const { error } = await db.auth.signUp({
          email,
          password: pass,
          options: {
            emailRedirectTo:
              "https://derryerrox.github.io/Nayela-Beauty-Studio/partner/",
          },
        });
        if (error) throw error;
        say(
          "Check your email for verification. Sign in after confirming your address to request access.",
        );
        tab(false);
        return;
      }
      const { error } = await db.auth.signInWithPassword({
        email,
        password: pass,
      });
      if (error) throw error;
      const result = await db.rpc("nayela_portal", { op: "request" });
      if (result.error) throw result.error;
      if (result.data === "approved" || result.data === "owner")
        grant({ db, owner: result.data === "owner" });
      else {
        await db.auth.signOut({ scope: "local" });
        say(
          result.data === "pending"
            ? "Awaiting owner approval."
            : "Access unavailable.",
        );
      }
    } catch {
      say("Unable to continue. Check your details and email verification.");
    } finally {
      change("");
      match("");
      see(false);
      wait(false);
    }
  }
  return (
    <>
      <h1 id="portal-title">Partner Portal</h1>
      <div className="tabs">
        {["Sign in", "Request access"].map((l, i) => (
          <button
            key={l}
            disabled={busy}
            aria-pressed={signup === !!i}
            onClick={() => {
              tab(!!i);
              change("");
              match("");
              say("");
              see(false);
            }}
          >
            {l}
          </button>
        ))}
      </div>
      <form key={String(signup)} onSubmit={submit}>
        <label>
          Email
          <input
            type="email"
            required
            name="email"
            autoComplete="username"
            defaultValue={setup ? "sales.nayelastudio@gmail.com" : ""}
            readOnly={setup}
          />
        </label>
        <label>
          Password
          <input
            autoComplete={signup ? "new-password" : "current-password"}
            type={eye ? "text" : "password"}
            required
            minLength={signup ? 8 : undefined}
            value={pass}
            onChange={(e) => change(e.target.value)}
          />
        </label>
        <button
          className="eye"
          type="button"
          aria-label={eye ? "Hide passwords" : "Show passwords"}
          onClick={() => see(!eye)}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M2 12Q12 -3 22 12Q12 27 2 12Z" />
            <circle cx="12" cy="12" r="3" />
            {eye && <path d="M3 3L21 21" />}
          </svg>
        </button>
        {signup && (
          <>
            <label>
              Confirm password
              <input
                type={eye ? "text" : "password"}
                required
                autoComplete="new-password"
                minLength={8}
                value={repeat}
                onChange={(e) => match(e.target.value)}
              />
            </label>
            <ul aria-live="polite">
              {checks.map(([label, ok]) => (
                <li key={label} className={ok ? "met" : ""}>
                  {ok ? "✓ " : "○ "}
                  {label}
                </li>
              ))}
            </ul>
          </>
        )}
        <button disabled={busy || (signup && !checks.every((c) => c[1]))}>
          {signup ? "Create account" : "Sign in"}
        </button>
      </form>
      <p role="status">{message}</p>
    </>
  );
}

function Brand() {
  return (
    <Image
      width={116}
      height={110}
      src={base + "/logo.png"}
      alt="Nayela Beauty Studio"
    />
  );
}
export function PartnerPage() {
  useEffect(() => {
    const clear = () => {
      const fragment = new URLSearchParams(location.hash.slice(1));
      if (
        fragment.has("access_token") ||
        fragment.has("error") ||
        fragment.has("refresh_token") ||
        new URLSearchParams(location.search).has("code")
      ) {
        window.history.replaceState(
          window.history.state,
          "",
          location.pathname,
        );
      }
    };
    clear();
    // A restored tab must not reveal a previous in-memory dashboard.
    const restore = (e: PageTransitionEvent) => {
      if (e.persisted) location.reload();
    };
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, []);
  return (
    <main className="partner">
      <a className="back" aria-label="Back to studio" href={base + "/"}>
        &larr;<span>Back</span>
      </a>
      <Theme />
      <div className="glass workspace">
        <Brand />
        {active || setup ? <Access /> : <p>Partner access is unavailable.</p>}
      </div>
    </main>
  );
}
export function Portal() {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button className="gate" onClick={() => dialog.current?.showModal()}>
        Partner Portal
      </button>
      <dialog ref={dialog} aria-labelledby="partner-invite">
        <button
          className="back"
          aria-label="Back to studio"
          onClick={() => dialog.current?.close()}
        >
          &larr;<span>Back</span>
        </button>
        <Theme portal />
        <div className="glass">
          <Brand />
          <h2 id="partner-invite">Partner Portal</h2>
          <p>Sign in to manage the studio website or request partner access.</p>
          <a {...magnet} className="btn" href={base + "/partner/"}>
            Continue to sign in
          </a>
        </div>
      </dialog>
    </>
  );
}
