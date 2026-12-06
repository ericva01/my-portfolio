"use client";

import { useEffect, useRef, useState } from "react";
import { isChristmasSeason } from "@/lib/season";

/* Pixel snowfall for the Christmas season, plus a little snow bank along the floor. */

type Flake = { x: number; y: number; size: number; speed: number; sway: number; phase: number; alpha: number };

export function Snowfall() {
  const [on, setOn] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setOn(isChristmasSeason()));
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (!on) return;
    const c = canvas.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let flakes: Flake[] = [];
    let w = 0;
    let h = 0;
    const spawn = (anywhere: boolean): Flake => {
      const size = Math.random() < 0.15 ? 4 : Math.random() < 0.55 ? 3 : 2;
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : -8 - Math.random() * 40,
        size,
        speed: 22 + size * 14 + Math.random() * 20,
        sway: 8 + Math.random() * 18,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.45 + Math.random() * 0.5,
      };
    };
    const fit = () => {
      w = c.width = window.innerWidth;
      h = c.height = window.innerHeight;
      const count = Math.min(150, Math.round((w * h) / 11000));
      flakes = Array.from({ length: count }, () => spawn(true));
    };
    fit();

    let frame = 0;
    let last = performance.now();
    let t = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += f.speed * dt;
        if (f.y > h + 8) Object.assign(f, spawn(false));
        const x = Math.round(f.x + Math.sin(t * 0.9 + f.phase) * f.sway);
        ctx.globalAlpha = f.alpha;
        ctx.fillStyle = "#f4f7f2";
        ctx.fillRect(x, Math.round(f.y), f.size, f.size);
      }
      ctx.globalAlpha = 1;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    const onVisibility = () => {
      cancelAnimationFrame(frame);
      if (!document.hidden) { last = performance.now(); frame = requestAnimationFrame(tick); }
    };
    window.addEventListener("resize", fit);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", fit);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [on]);

  if (!on) return null;
  return (
    <>
      <canvas ref={canvas} className="snowfall" aria-hidden="true" />
      <div className="snow-bank" aria-hidden="true" />
    </>
  );
}
