"use client";

import { useEffect, useRef, useState } from "react";

const NAMES = ["Velocity", "VollaPay", "KamaPay", "Swipas", "Edusproute"];
const DECOYS: [string, string][] = [
  ["Miden", "#e23b4a"],
  ["Eyeweer", "#ec7e00"],
  ["ODOS", "#00a87e"],
  ["Kondo", "#e61e8c"],
];

type Mode = "idle" | "play" | "over";
type Food = { name: string; x: number; y: number; vx: number; vy: number; born: number; bad?: boolean; color?: string };
type Part = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color?: string;
  ash?: boolean;
  flame?: boolean;
  sz?: number;
  delay?: number;
};
type Pop = { x: number; y: number; text: string; life: number };

/**
 * "Help Nibble find the projects": steer the blob to eat real project names
 * and avoid the coloured decoys. Ported from the design's 404 page.
 */
export function NotFoundGame() {
  const cvRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [found, setFound] = useState(0);
  const [mode, setModeState] = useState<Mode>("idle");
  const [failName, setFailName] = useState("");
  const aimRef = useRef<(e: React.PointerEvent<HTMLCanvasElement>) => void>(() => {});

  useEffect(() => {
    const cv = cvRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d")!;
    let W = 760;
    let H = 428;
    let R = 20;
    let raf = 0;
    let modeNow: Mode = "idle";
    let scoreNow = 0;
    let decoyIdx = 0;
    let nextIdx = 3;
    const keys: Record<string, boolean> = {};
    const me = { x: 0, y: 0, dir: 1, size: 1, chomp: 0 };
    let target = { x: 0, y: 0 };
    let food: Food[] = [];
    let parts: Part[] = [];
    let pops: Pop[] = [];
    let eaten = new Set<string>();
    let burn: { t0: number; dust: boolean } | null = null;

    const setMode = (m: Mode) => {
      modeNow = m;
      setModeState(m);
    };

    const fit = () => {
      const d = window.devicePixelRatio || 1;
      W = cv.clientWidth;
      H = cv.clientHeight;
      cv.width = W * d;
      cv.height = H * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };

    const spawn = (name: string, i = 0): Food => {
      const a = Math.random() * 6.28;
      let x: number;
      let y: number;
      let tries = 0;
      do {
        x = 60 + Math.random() * (W - 120);
        y = 48 + Math.random() * (H - 96);
        tries++;
      } while (tries < 20 && Math.hypot(x - me.x, y - me.y) < R * 4);
      return { name, x, y, vx: Math.cos(a) * 0.5, vy: Math.sin(a) * 0.5, born: Date.now() + i * 120 };
    };

    const spawnDecoy = (i = 0): Food => {
      decoyIdx++;
      const [name, color] = DECOYS[decoyIdx % DECOYS.length];
      const f = spawn(name, i);
      f.bad = true;
      f.color = color;
      f.vx *= 0.9 / 0.5;
      f.vy *= 0.9 / 0.5;
      return f;
    };

    const reset = () => {
      R = Math.max(20, Math.min(W, H) * 0.075);
      Object.assign(me, { x: W / 2, y: H / 2, dir: 1, size: 1, chomp: 0 });
      target = { x: W / 2, y: H / 2 };
      parts = [];
      pops = [];
      eaten = new Set();
      burn = null;
      food = NAMES.slice(0, 3).map((n, i) => spawn(n, i));
      nextIdx = 3;
      food.push(spawnDecoy(0), spawnDecoy(1));
    };

    const eat = (f: Food) => {
      if (f.bad) {
        me.chomp = 1;
        for (let i = 0; i < 18; i++) {
          const a = Math.random() * 6.28;
          const v = 1 + Math.random() * 4;
          parts.push({ x: f.x, y: f.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, color: f.color });
        }
        food = food.filter((x) => x !== f);
        burn = { t0: Date.now(), dust: false };
        setFailName(f.name);
        setMode("over");
        return;
      }
      me.chomp = 1;
      me.size = Math.min(1.6, me.size + 0.05);
      for (let i = 0; i < 12; i++) {
        const a = Math.random() * 6.28;
        const v = 1 + Math.random() * 3;
        parts.push({ x: f.x, y: f.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1 });
      }
      pops.push({ x: f.x, y: f.y - 10, text: "+1 " + f.name, life: 1 });
      eaten.add(f.name);
      const nm = NAMES[nextIdx++ % NAMES.length];
      food = food.filter((x) => x !== f).concat(spawn(nm));
      if (scoreNow % 3 === 2 && food.filter((x) => x.bad).length < 4) food.push(spawnDecoy());
      scoreNow++;
      setScore(scoreNow);
      setFound(eaten.size);
    };

    aimRef.current = (e) => {
      if (modeNow === "over") {
        if (e.type !== "pointerdown" || (burn && Date.now() - burn.t0 < 1600)) return;
        reset();
        scoreNow = 0;
        setScore(0);
        setFound(0);
        setFailName("");
        setMode("play");
      }
      const r = e.currentTarget.getBoundingClientRect();
      target = { x: e.clientX - r.left, y: e.clientY - r.top };
      if (modeNow === "idle") setMode("play");
    };

    const loop = () => {
      const now = Date.now();
      const root = getComputedStyle(document.documentElement);
      const ink = root.getPropertyValue("--ink").trim() || "#1a1a1a";
      const bg = root.getPropertyValue("--about-card").trim() || "#fff";
      const family = root.getPropertyValue("--font-saprona").trim() || "sans-serif";

      if (keys.ArrowLeft || keys.ArrowRight || keys.ArrowUp || keys.ArrowDown) {
        target.x = Math.max(0, Math.min(W, me.x + ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)) * 60));
        target.y = Math.max(0, Math.min(H, me.y + ((keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0)) * 60));
      }
      const r = R * me.size;
      const dx = target.x - me.x;
      const dy = target.y - me.y;
      const over = modeNow === "over";
      if (!over) {
        me.x += dx * 0.12;
        me.y += dy * 0.12;
      }
      if (Math.abs(dx) > 2) me.dir = dx > 0 ? 1 : -1;
      me.x = Math.max(r, Math.min(W - r, me.x));
      me.y = Math.max(r, Math.min(H - r, me.y));
      me.chomp = Math.max(0, me.chomp - 0.06);
      let near = 0;

      ctx.clearRect(0, 0, W, H);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      if (modeNow === "idle") {
        ctx.globalAlpha = 0.07;
        ctx.fillStyle = ink;
        ctx.font = `500 ${Math.round(H * 0.6)}px ${family}`;
        ctx.fillText("404", W / 2, H / 2 + H * 0.04);
        ctx.globalAlpha = 1;
      }

      ctx.font = `500 15px ${family}`;
      for (const f of food.slice()) {
        if (!over) {
          f.x += f.vx;
          f.y += f.vy;
        }
        const fw = ctx.measureText(f.name).width + 28;
        if (f.x < fw / 2 || f.x > W - fw / 2) f.vx *= -1;
        if (f.y < 20 || f.y > H - 20) f.vy *= -1;
        const d = Math.hypot(f.x - me.x, f.y - me.y);
        if (!f.bad) near = Math.max(near, Math.max(0, 1 - (d - r) / (r * 2.5)));
        if (!over && d < r + 12 && now > f.born) {
          eat(f);
          continue;
        }
        ctx.globalAlpha = Math.min(1, Math.max(0, (now - f.born) / 300));
        ctx.fillStyle = f.bad ? f.color! : ink;
        ctx.beginPath();
        ctx.roundRect(f.x - fw / 2, f.y - 17, fw, 34, 17);
        ctx.fill();
        ctx.fillStyle = f.bad ? "#ffffff" : bg;
        ctx.fillText(f.name, f.x, f.y + 1);
        ctx.globalAlpha = 1;
      }

      const open = Math.max(near * 0.9, me.chomp);
      const B = burn as { t0: number; dust: boolean } | null;
      const bt = B ? now - B.t0 : 0;
      if (B && !B.dust && bt > 900) {
        // Crumble into ash and embers
        B.dust = true;
        const step = Math.max(3, r / 7);
        for (let yy = -r; yy <= r; yy += step)
          for (let xx = -r; xx <= r; xx += step) {
            if (xx * xx + yy * yy > r * r) continue;
            const ember = Math.random() < 0.35;
            parts.push({
              x: me.x + xx,
              y: me.y + yy,
              vx: (Math.random() - 0.5) * 1.2 + xx * 0.01,
              vy: -Math.random() * 1.6 - 0.3,
              life: 1 + Math.random() * 0.6,
              ash: true,
              sz: step * (0.4 + Math.random() * 0.5),
              color: ember ? (Math.random() < 0.5 ? "#ff7a1a" : "#ffc23d") : "#5a5550",
              delay: Math.random() * 18 + (r - yy) * 0.08,
            });
          }
      }
      if (B && !B.dust && Math.random() < 0.9)
        for (let i = 0; i < 3; i++)
          parts.push({
            x: me.x + (Math.random() - 0.5) * r * 1.6,
            y: me.y + r * (0.2 + Math.random() * 0.6),
            vx: (Math.random() - 0.5) * 0.6,
            vy: -1.5 - Math.random() * 2.5,
            life: 0.8 + Math.random() * 0.4,
            flame: true,
            sz: r * (0.12 + Math.random() * 0.16),
            color: Math.random() < 0.5 ? "#ff5a1f" : "#ffb020",
          });
      const heat = B ? Math.min(1, bt / 700) : 0;
      const bodyCol = heat
        ? `rgb(${Math.round(26 + heat * 200)},${Math.round(26 + heat * 60)},${Math.round(26 - heat * 10)})`
        : ink;

      if (!(B && B.dust)) {
        // Nibble
        ctx.save();
        ctx.translate(me.x, me.y);
        ctx.scale(me.dir, 1);
        const squish = 1 + Math.sin(now / 160) * 0.03;
        if (heat) {
          ctx.translate((Math.random() - 0.5) * heat * 3, (Math.random() - 0.5) * heat * 3);
          ctx.shadowColor = "#ff6a00";
          ctx.shadowBlur = heat * r * 0.8;
        }
        ctx.fillStyle = bodyCol;
        ctx.beginPath();
        ctx.ellipse(0, 0, r * squish, r / squish, 0, 0, 6.28);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.ellipse(-r * 0.55, -r * 0.82, r * 0.16, r * 0.3, -0.4, 0, 6.28);
        ctx.ellipse(r * 0.1, -r * 0.95, r * 0.16, r * 0.3, 0.2, 0, 6.28);
        ctx.fill();
        const blink = now % 3200 < 120 ? 0.15 : 1;
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.ellipse(r * 0.12, -r * 0.22, r * 0.2, r * 0.24 * blink, 0, 0, 6.28);
        ctx.ellipse(r * 0.56, -r * 0.2, r * 0.17, r * 0.21 * blink, 0, 0, 6.28);
        ctx.fill();
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.arc(r * 0.18, -r * 0.2, r * 0.09 * blink, 0, 6.28);
        ctx.arc(r * 0.6, -r * 0.18, r * 0.08 * blink, 0, 6.28);
        ctx.fill();
        ctx.fillStyle = bg;
        if (over) {
          ctx.strokeStyle = bg;
          ctx.lineWidth = r * 0.08;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.arc(r * 0.42, r * 0.5, r * 0.2, Math.PI * 1.15, Math.PI * 1.85);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.ellipse(r * 0.42, r * 0.32, r * 0.26, r * (0.06 + open * 0.3), 0, 0, 6.28);
          ctx.fill();
        }
        ctx.restore();
      }

      parts = parts.filter((p) => {
        if (p.delay && p.delay > 0) {
          p.delay--;
          return true;
        }
        return (p.life -= p.ash ? 0.012 : p.flame ? 0.04 : 0.035) > 0;
      });
      for (const p of parts) {
        if (p.ash) {
          if (p.delay && p.delay > 0) {
            ctx.fillStyle = p.color!;
            ctx.globalAlpha = 1;
            ctx.fillRect(p.x - p.sz! / 2, p.y - p.sz! / 2, p.sz!, p.sz!);
            continue;
          }
          p.x += p.vx + Math.sin((now + p.y * 20) / 300) * 0.4;
          p.y += p.vy;
          p.vy -= 0.01;
          ctx.fillStyle = p.color!;
          ctx.globalAlpha = Math.min(1, p.life);
          const s2 = p.sz! * Math.min(1, p.life);
          ctx.fillRect(p.x - s2 / 2, p.y - s2 / 2, s2, s2);
          continue;
        }
        if (p.flame) {
          p.x += p.vx;
          p.y += p.vy;
          ctx.fillStyle = p.color!;
          ctx.globalAlpha = p.life * 0.85;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.sz! * p.life, 0, 6.28);
          ctx.fill();
          continue;
        }
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.94;
        p.vy *= 0.94;
        ctx.fillStyle = p.color || ink;
        ctx.globalAlpha = p.life * 0.7;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3 * p.life, 0, 6.28);
        ctx.fill();
      }

      ctx.fillStyle = ink;
      pops = pops.filter((p) => (p.life -= 0.02) > 0);
      ctx.font = `500 14px ${family}`;
      for (const p of pops) {
        p.y -= 0.6;
        ctx.globalAlpha = p.life;
        ctx.fillText(p.text, p.x, p.y);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(loop);
    };

    const onResize = () => fit();
    const onKey = (e: KeyboardEvent) => {
      if (!/Arrow/.test(e.key)) return;
      e.preventDefault();
      keys[e.key] = e.type === "keydown";
      if (modeNow === "idle") setMode("play");
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKey);
    fit();
    reset();
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKey);
    };
  }, []);

  const all = found >= NAMES.length;
  const hint =
    mode === "over"
      ? `${failName} isn’t on the portfolio. Tap to try again`
      : all
        ? "All projects found. See them on the homepage"
        : "Eat the projects. Avoid the coloured ones";
  const showHint = mode === "idle" || mode === "over" || all;

  return (
    <div className="relative w-full max-w-[760px]">
      <canvas
        ref={cvRef}
        aria-label="Nibble game: steer to eat the project names"
        onPointerDown={(e) => aimRef.current(e)}
        onPointerMove={(e) => aimRef.current(e)}
        className="block aspect-video w-full cursor-crosshair touch-none rounded-[28px] border border-hairline bg-about-card"
      />
      <div className="pointer-events-none absolute inset-x-5 top-4 flex justify-between text-sm tracking-[0.24px] text-stone tabular-nums">
        <span>Eaten {score}</span>
        <span>
          {found} of {NAMES.length} projects found
        </span>
      </div>
      <div
        className="pointer-events-none absolute inset-x-0 bottom-5 flex justify-center"
        style={{ opacity: showHint ? 1 : 0, transition: "opacity 300ms cubic-bezier(0.16,1,0.3,1)" }}
      >
        <span className="rounded-full bg-about px-4 py-2 text-sm tracking-[0.24px]">{hint}</span>
      </div>
    </div>
  );
}
