"use client";
import { useEffect } from "react";
function reduced() {
  return matchMedia("(prefers-reduced-motion: reduce)").matches;
}
export function Theme() {
  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || reduced()) return;
      const el = document.documentElement;
      el.style.setProperty("--x", e.clientX + "px");
      el.style.setProperty("--y", e.clientY + "px");
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);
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
        ☀<span className="sr">Switch to light theme</span>
      </span>
      <span className="night">
        ☾<span className="sr">Switch to dark theme</span>
      </span>
    </button>
  );
}
export function magnet(e: React.PointerEvent<HTMLAnchorElement>) {
  if (e.pointerType !== "mouse" || reduced()) return;
  const t = e.currentTarget,
    r = t.getBoundingClientRect();
  t.style.translate =
    (e.clientX - r.left - r.width / 2) * 0.1 +
    "px " +
    (e.clientY - r.top - r.height / 2) * 0.15 +
    "px";
}
