"use client";

import { useEffect, useRef } from "react";

export function usePointerTilt() {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    if (
      !card ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const s = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 };
    let raf = 0;
    let last = 0;

    const step = (now: number) => {
      const dt = Math.min(0.032, (now - (last || now)) / 1000 || 0.016);
      last = now;
      const k = 340;
      const c = 28;
      s.vx += (k * (s.tx - s.x) - c * s.vx) * dt;
      s.vy += (k * (s.ty - s.y) - c * s.vy) * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      card.style.setProperty("--rx", `${s.y.toFixed(3)}deg`);
      card.style.setProperty("--ry", `${s.x.toFixed(3)}deg`);

      const settled =
        Math.abs(s.tx - s.x) < 0.01 &&
        Math.abs(s.ty - s.y) < 0.01 &&
        Math.abs(s.vx) < 0.01 &&
        Math.abs(s.vy) < 0.01;
      raf = settled ? 0 : requestAnimationFrame(step);
    };

    const kick = () => {
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(step);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = card.getBoundingClientRect();
      const px = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      const py = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      s.tx = Math.max(-1, Math.min(1, px)) * 6;
      s.ty = Math.max(-1, Math.min(1, py)) * -5;
      kick();
    };

    const onLeave = () => {
      s.tx = 0;
      s.ty = 0;
      kick();
    };

    card.addEventListener("pointermove", onMove);
    card.addEventListener("pointerleave", onLeave);
    return () => {
      card.removeEventListener("pointermove", onMove);
      card.removeEventListener("pointerleave", onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return cardRef;
}
