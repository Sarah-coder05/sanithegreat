"use client";

import { useEffect, useRef, useState } from "react";
import { skyConfig, type Condition, type RGB } from "@/lib/sky";

type Props = { condition: Condition; dark: boolean; hour: number; ready: boolean };

/**
 * Full-viewport animated sky: cross-fading gradient, stars, sun glow,
 * drifting clouds, and a weather particle layer (rain, dust, haze).
 */
export function SkyBackground({ condition, dark, hour, ready }: Props) {
  const starRef = useRef<HTMLCanvasElement>(null);
  const skyRef = useRef<HTMLCanvasElement>(null);
  const fxRef = useRef<HTMLCanvasElement>(null);

  // Latest inputs for the animation loops, without restarting them
  const live = useRef({ condition, dark, hour });
  useEffect(() => {
    live.current = { condition, dark, hour };
  }, [condition, dark, hour]);

  // Two gradient layers that cross-fade when the sky changes
  // Until local time is known the body's theme colour shows through.
  const grad = ready ? skyConfig(condition, dark, hour).grad : null;
  const [layers, setLayers] = useState<{ a: string; b: string; front: "a" | "b" }>({
    a: "transparent",
    b: "transparent",
    front: "a",
  });
  useEffect(() => {
    if (!grad) return;
    const t = setTimeout(() =>
      setLayers((s) => {
        const cur = s.front === "a" ? s.a : s.b;
        if (cur === grad) return s;
        if (cur === "transparent") return { ...s, a: grad, front: "a" };
        return s.front === "a" ? { ...s, b: grad, front: "b" } : { ...s, a: grad, front: "a" };
      }),
    );
    return () => clearTimeout(t);
  }, [grad]);

  // Stars, sun and clouds
  useEffect(() => {
    const cv = skyRef.current!;
    const sc = starRef.current!;
    const ctx = cv.getContext("2d")!;
    const sctx = sc.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const size = () => {
      const d = 0.33; // clouds are soft, render them at low resolution
      cv.width = innerWidth * d;
      cv.height = innerHeight * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      const sd = Math.min(window.devicePixelRatio || 1, 2);
      sc.width = innerWidth * sd;
      sc.height = innerHeight * sd;
      sctx.setTransform(sd, 0, 0, sd, 0, 0);
    };
    size();
    window.addEventListener("resize", size);

    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    const stars = Array.from({ length: 160 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.7,
      r: rnd(0.4, 1.3),
      a: rnd(0.3, 1),
      f: rnd(0.5, 2),
      p: rnd(0, 6.28),
    }));
    const cloudLayers = [
      { base: 0.74, amp: 0.04, speed: 5, alpha: 0.5, n: 22, rs: [0.08, 0.14] },
      { base: 0.86, amp: 0.04, speed: 9, alpha: 0.8, n: 26, rs: [0.09, 0.16] },
      { base: 0.98, amp: 0.03, speed: 14, alpha: 0.95, n: 24, rs: [0.1, 0.18] },
    ].map((L) => ({
      ...L,
      puffs: Array.from({ length: L.n }, (_, i) => ({
        x: (i + rnd(-0.3, 0.3)) / L.n,
        dy: rnd(-1, 1),
        r: rnd(L.rs[0], L.rs[1]),
      })),
    }));

    const cfgNow = () => skyConfig(live.current.condition, live.current.dark, live.current.hour);
    const c0 = cfgNow();
    const cur = {
      cloud: [...c0.cloud] as RGB,
      shade: [...c0.shade] as RGB,
      sunC: [...c0.sunC] as RGB,
      stars: c0.stars,
      sun: c0.sunA,
      dense: c0.dense,
    };
    const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
    const rgba = (c: RGB, a: number) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

    const t0 = performance.now();
    let last = 0;
    let raf = 0;

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 33) return; // ~30fps is plenty for ambience
      last = now;
      const cfg = cfgNow();
      const t = reduce ? 0 : (now - t0) / 1000;
      for (let i = 0; i < 3; i++) {
        cur.cloud[i] = lerp(cur.cloud[i], cfg.cloud[i], 0.03);
        cur.shade[i] = lerp(cur.shade[i], cfg.shade[i], 0.03);
        cur.sunC[i] = lerp(cur.sunC[i], cfg.sunC[i], 0.03);
      }
      cur.stars = lerp(cur.stars, cfg.stars, 0.03);
      cur.sun = lerp(cur.sun, cfg.sunA, 0.03);
      cur.dense = lerp(cur.dense, cfg.dense, 0.03);

      const W = innerWidth;
      const H = innerHeight;
      ctx.clearRect(0, 0, W, H);
      sctx.clearRect(0, 0, W, H);

      if (cur.stars > 0.02) {
        for (const s of stars) {
          const a = s.a * (0.55 + 0.45 * Math.sin(t * s.f + s.p)) * cur.stars;
          sctx.fillStyle = `rgba(255,255,255,${a})`;
          sctx.beginPath();
          sctx.arc(s.x * W, s.y * H, s.r, 0, 6.28);
          sctx.fill();
        }
      }

      if (cur.sun > 0.02) {
        // Sun arcs across the sky from 6:00 to 18:00 local time (UTC+1)
        const hrF = (Date.now() / 3_600_000 + 1) % 24;
        const f = hrF >= 6 && hrF <= 18 ? (hrF - 6) / 12 : 0.7;
        const sx = W * (0.12 + 0.76 * f);
        const sy = H * (0.5 - 0.36 * Math.sin(Math.PI * f));
        const m = Math.min(W, H);
        const a = cur.sun;
        const col = (al: number) => rgba(cur.sunC, al);

        let g = sctx.createRadialGradient(sx, sy, 0, sx, sy, Math.max(W, H) * 1.1);
        g.addColorStop(0, col(0.3 * a));
        g.addColorStop(0.12, col(0.16 * a));
        g.addColorStop(0.35, col(0.06 * a));
        g.addColorStop(1, col(0));
        sctx.fillStyle = g;
        sctx.fillRect(0, 0, W, H);

        const pr = Math.max(22, m * 0.032);
        g = sctx.createRadialGradient(sx, sy, 0, sx, sy, pr * 6);
        g.addColorStop(0, `rgba(255,255,252,${0.95 * a})`);
        g.addColorStop(0.16, `rgba(255,253,244,${0.85 * a})`);
        g.addColorStop(0.3, col(0.35 * a));
        g.addColorStop(0.6, col(0.1 * a));
        g.addColorStop(1, col(0));
        sctx.fillStyle = g;
        sctx.beginPath();
        sctx.arc(sx, sy, pr * 6, 0, 6.28);
        sctx.fill();

        g = sctx.createRadialGradient(sx, sy, 0, sx, sy, pr);
        g.addColorStop(0, `rgba(255,255,255,${a})`);
        g.addColorStop(0.7, `rgba(255,255,250,${a})`);
        g.addColorStop(1, "rgba(255,252,240,0)");
        sctx.fillStyle = g;
        sctx.beginPath();
        sctx.arc(sx, sy, pr, 0, 6.28);
        sctx.fill();
      }

      const U = Math.min(W * 0.9, H * 1.15);
      for (const L of cloudLayers) {
        const span = W * 1.5;
        for (const p of L.puffs) {
          const x = ((p.x * span + t * L.speed) % span) - W * 0.25;
          const r = p.r * U * cur.dense;
          const y = H * (L.base + L.amp * Math.sin(p.x * 12 + L.base * 7) + p.dy * 0.02) + r * 0.15;
          const a = Math.min(1, L.alpha * cur.dense);
          let g = ctx.createRadialGradient(x, y + r * 0.28, 0, x, y + r * 0.28, r);
          g.addColorStop(0, rgba(cur.shade, a * 0.55));
          g.addColorStop(1, rgba(cur.shade, 0));
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(x, y + r * 0.28, r, 0, 6.28);
          ctx.fill();
          g = ctx.createRadialGradient(x, y - r * 0.12, 0, x, y - r * 0.12, r * 0.92);
          g.addColorStop(0, rgba(cur.cloud, a * 0.9));
          g.addColorStop(0.5, rgba(cur.cloud, a * 0.45));
          g.addColorStop(1, rgba(cur.cloud, 0));
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(x, y - r * 0.12, r * 0.92, 0, 6.28);
          ctx.fill();
        }
      }
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
    };
  }, []);

  // Weather particles: rain streaks, harmattan dust, cold motes, dry-heat embers
  useEffect(() => {
    const cv = fxRef.current!;
    const ctx = cv.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const size = () => {
      cv.width = innerWidth;
      cv.height = innerHeight;
    };
    size();
    window.addEventListener("resize", size);

    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    type P = { x: number; y: number; v: number; r: number; a: number; p: number };
    let parts: P[] = [];
    let kind: Condition | null = null;
    const seed = (k: Condition) => {
      const W = innerWidth;
      const H = innerHeight;
      const n = k === "rain" ? 140 : k === "harmattan" ? 90 : k === "cold" ? 45 : k === "dry" ? 24 : 0;
      parts = Array.from({ length: n }, () => ({
        x: rnd(0, W),
        y: rnd(0, H),
        v: k === "rain" ? rnd(9, 16) : rnd(0.15, 0.6),
        r: k === "rain" ? rnd(10, 22) : rnd(0.8, k === "cold" ? 3 : 2.4),
        a: rnd(0.25, 1),
        p: rnd(0, 6.28),
      }));
    };

    let raf = 0;
    const loop = () => {
      const { condition: k, dark: dk } = live.current;
      if (k !== kind) {
        kind = k;
        seed(k);
      }
      const W = innerWidth;
      const H = innerHeight;
      ctx.clearRect(0, 0, W, H);
      for (const p of parts) {
        if (kind === "rain") {
          ctx.strokeStyle = dk
            ? `rgba(200,215,235,${0.28 * p.a})`
            : `rgba(60,80,110,${0.22 * p.a})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.r * 0.18, p.y + p.r);
          ctx.stroke();
          if (!reduce) {
            p.y += p.v;
            p.x -= p.v * 0.18;
            if (p.y > H) {
              p.y = -p.r;
              p.x = rnd(0, W + 60);
            }
          }
        } else {
          const col =
            kind === "harmattan"
              ? dk ? "210,170,110" : "170,120,60"
              : kind === "cold"
                ? dk ? "200,220,255" : "110,140,190"
                : dk ? "255,210,150" : "210,150,80";
          ctx.fillStyle = `rgba(${col},${(kind === "harmattan" ? 0.35 : 0.3) * p.a})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, 6.28);
          ctx.fill();
          if (!reduce) {
            p.p += 0.01;
            if (kind === "harmattan") {
              p.x += p.v * 1.6;
              p.y += Math.sin(p.p) * 0.25;
            } else if (kind === "cold") {
              p.y += p.v;
              p.x += Math.sin(p.p) * 0.3;
            } else {
              p.y -= p.v * 0.6;
              p.x += Math.sin(p.p) * 0.2;
            }
            if (p.x > W + 5) p.x = -5;
            if (p.y > H + 5) p.y = -5;
            if (p.y < -5) p.y = H + 5;
          }
        }
      }
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
    };
  }, []);

  const fixed = "pointer-events-none fixed inset-0 h-full w-full";
  return (
    <>
      <div
        aria-hidden
        className={`${fixed} z-0 transition-opacity duration-[1800ms]`}
        style={{ background: layers.a, opacity: layers.front === "a" ? 1 : 0 }}
      />
      <div
        aria-hidden
        className={`${fixed} z-0 transition-opacity duration-[1800ms]`}
        style={{ background: layers.b, opacity: layers.front === "b" ? 1 : 0 }}
      />
      <canvas ref={starRef} aria-hidden className={`${fixed} z-0`} />
      <canvas ref={skyRef} aria-hidden className={`${fixed} z-0`} />
      <canvas
        ref={fxRef}
        aria-hidden
        className={`${fixed} z-[8] transition-opacity duration-[1600ms]`}
        style={{ opacity: condition === "clear" ? 0 : 1 }}
      />
    </>
  );
}
