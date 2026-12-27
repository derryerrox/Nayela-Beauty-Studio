"use client";
import { useEffect } from "react";
function reduced() {
  return matchMedia("(prefers-reduced-motion: reduce)").matches;
}
export function Theme({ portal = false }: { portal?: boolean }) {
  useEffect(() => {
    if (portal) return;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || reduced()) return;
      const el = document.documentElement;
      el.style.setProperty("--x", e.clientX + "px");
      el.style.setProperty("--y", e.clientY + "px");
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [portal]);
  async function change(e: React.MouseEvent<HTMLButtonElement>) {
    const el = document.documentElement,
      r = e.currentTarget.getBoundingClientRect();
    const x = e.detail ? e.clientX : r.left + r.width / 2,
      y = e.detail ? e.clientY : r.top + r.height / 2;
    const radius = Math.ceil(
      Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)),
    );
    const set = () => {
      el.dataset.theme = el.dataset.theme === "light" ? "dark" : "light";
      try {
        localStorage.setItem("nayela-theme", el.dataset.theme);
      } catch {}
    };
    if (!document.startViewTransition || reduced()) {
      set();
      return;
    }
    const transition = document.startViewTransition(set);
    try {
      await transition.ready;
      el.animate(
        {
          clipPath: [0, radius].map(
            (n) => "circle(" + n + "px at " + x + "px " + y + "px)",
          ),
        },
        {
          duration: 550,
          easing: "cubic-bezier(.2,.75,.22,1)",
          pseudoElement: "::view-transition-new(root)",
        },
      );
    } catch {}
  }
  return (
    <button className="theme" onClick={change}>
      <span className="day">
        <svg
          aria-hidden="true"
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
        </svg>
        <span className="sr">Switch to light theme</span>
      </span>
      <span className="night">
        <svg
          aria-hidden="true"
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        >
          <path d="M20.8 14.4A9 9 0 0 1 9.6 3.2a9 9 0 0 0 11.2 11.2Z" />
        </svg>
        <span className="sr">Switch to dark theme</span>
      </span>
    </button>
  );
}
function follow(e: React.PointerEvent<HTMLAnchorElement>) {
  if (e.pointerType !== "mouse" || reduced()) return;
  const t = e.currentTarget,
    r = t.getBoundingClientRect();
  t.style.translate =
    (e.clientX - r.left - r.width / 2) * 0.14 +
    "px " +
    (e.clientY - r.top - r.height / 2) * 0.22 +
    "px";
}

function release(e: React.PointerEvent<HTMLAnchorElement>) {
  e.currentTarget.style.translate = "";
}
export const magnet = {
  onPointerMove: follow,
  onPointerLeave: release,
  onPointerCancel: release,
};
