"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  HandSwipeLeft,
} from "@phosphor-icons/react";
import { projects } from "@/data/projects";
import { site } from "@/data/site";
import { MediaFill } from "./MediaFill";
import { WeatherIcon } from "./WeatherIcon";
import { ARCHIVE_SRC } from "./ArchiveOverlay";
import type { Condition } from "@/lib/sky";

const ease = "cubic-bezier(0.16,1,0.3,1)";

type Props = {
  open: boolean;
  onClose: () => void;
  onOpenAbout: () => void;
  onOpenArchive: () => void;
  time: string;
  condition: Condition;
  dark: boolean;
  weatherLabel: string;
  manualTheme: boolean;
  onAutoTheme: () => void;
};

export function MenuOverlay({
  open,
  onClose,
  onOpenAbout,
  onOpenArchive,
  time,
  condition,
  dark,
  weatherLabel,
  manualTheme,
  onAutoTheme,
}: Props) {
  // Warm the browser cache for the Archive as soon as the menu opens
  const warmed = useRef(false);
  useEffect(() => {
    if (!open || warmed.current) return;
    warmed.current = true;
    fetch(ARCHIVE_SRC, { priority: "low" }).catch(() => {});
  }, [open]);

  /** Staggered reveal applied to each block in the menu */
  const reveal = (delay: number, distance = 32): CSSProperties => ({
    opacity: open ? 1 : 0,
    transform: `translateY(${open ? 0 : distance}px)`,
    filter: `blur(${open ? 0 : 8}px)`,
    transition: `opacity 480ms ${ease} ${delay}ms, transform 620ms ${ease} ${delay}ms, filter 480ms ${ease} ${delay}ms`,
  });

  const links = [
    {
      label: "About",
      href: "#about",
      onClick: (e: React.MouseEvent) => {
        e.preventDefault();
        onOpenAbout();
      },
    },
    {
      label: "Archive",
      href: "/archive.html",
      onClick: (e: React.MouseEvent) => {
        e.preventDefault();
        onOpenArchive();
      },
    },
    { label: "Resume", href: site.resume, external: true },
  ];

  return (
    <div
      aria-hidden={!open}
      inert={!open}
      className="fixed inset-0 z-[9] overflow-y-auto bg-menu backdrop-blur-[16px]"
      style={{
        opacity: open ? 1 : 0,
        pointerEvents: open ? "auto" : "none",
        transition: `opacity 360ms ${ease}`,
      }}
    >
      {/* Soft fade under the nav while scrolling */}
      <div aria-hidden className="pointer-events-none sticky top-0 z-[2] h-0">
        <div
          className="absolute inset-x-0 top-0 h-28 backdrop-blur-[20px]"
          style={{
            background: "linear-gradient(180deg,var(--menu-bg) 0%,transparent 100%)",
            maskImage: "linear-gradient(180deg,#000 0%,#000 55%,transparent 100%)",
            WebkitMaskImage: "linear-gradient(180deg,#000 0%,#000 55%,transparent 100%)",
          }}
        />
      </div>

      <div className="mx-auto grid min-h-full max-w-[1320px] grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] items-center gap-10 px-6 pt-24 pb-10 sm:gap-12 sm:px-[clamp(24px,6vw,96px)] sm:pb-12">
        <nav className="flex flex-col gap-2">
          {links.map((l, i) => (
            <a
              key={l.label}
              href={l.href}
              onClick={l.onClick}
              target={l.external ? "_blank" : undefined}
              rel={l.external ? "noopener" : undefined}
              className="text-gradient-hover font-display text-[clamp(44px,6vw,88px)] leading-[1.1] font-medium tracking-[-0.03em] text-ink"
              style={reveal(80 + i * 70)}
            >
              {l.label}
            </a>
          ))}
        </nav>

        <CardDeck open={open} onClose={onClose} />

        <div className="flex max-w-[360px] flex-col gap-7 justify-self-start sm:gap-10 desk:justify-self-end">
          <div className="flex flex-col gap-4">
            <span className="text-lg tracking-[0.24px] text-ink tabular-nums" style={reveal(330)}>
              {time}
            </span>
            <span
              className="flex items-center gap-2.5 text-[13px] tracking-[1.4px] text-ink uppercase"
              style={reveal(390)}
            >
              <WeatherIcon condition={condition} dark={dark} size={20} />
              {site.city} · {weatherLabel}
            </span>
            {manualTheme && (
              <button
                type="button"
                onClick={onAutoTheme}
                className="cursor-pointer self-start text-sm tracking-[0.24px] text-stone underline"
              >
                Match my time and weather
              </button>
            )}
          </div>
          <div className="flex flex-col gap-3.5">
            <span className="text-[13px] tracking-[1.4px] text-ink uppercase" style={reveal(450)}>
              Let’s connect
            </span>
            <a
              href={`mailto:${site.email}`}
              className="inline-block tracking-[0.24px] text-ink hover:underline"
              style={reveal(510)}
            >
              {site.email}
            </a>
          </div>
        </div>

        <div
          className="col-span-full flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t border-hairline pt-6"
          style={reveal(560)}
        >
          <span className="text-[13px] tracking-[1.4px] text-stone uppercase">Elsewhere</span>
          <div className="flex flex-wrap gap-x-7 gap-y-2">
            {site.socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener"
                className="flex items-center gap-1.5 tracking-[0.24px] text-ink hover:underline"
              >
                {s.label}
                <ArrowUpRight size={14} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Tinder-style stack of project covers: drag or use arrows to browse. */
function CardDeck({ open, onClose }: { open: boolean; onClose: () => void }) {
  const n = projects.length;
  const [deck, setDeck] = useState(0);
  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [fly, setFly] = useState(0);
  const startX = useRef(0);
  const flyTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const nudged = useRef(false);

  const fling = (dir: number, step: number) => {
    setDragging(false);
    setFly(dir);
    clearTimeout(flyTimer.current);
    flyTimer.current = setTimeout(() => {
      setFly(0);
      setDx(0);
      setDeck((d) => (d + step + n) % n);
    }, 280);
  };

  // Hint that the deck is swipeable the first time the menu opens
  useEffect(() => {
    if (!open || nudged.current) return;
    nudged.current = true;
    let back: ReturnType<typeof setTimeout>;
    const t = setTimeout(() => {
      setDx((v) => (v === 0 ? -46 : v));
      back = setTimeout(() => setDx((v) => (v === -46 ? 0 : v)), 420);
    }, 1100);
    return () => {
      clearTimeout(t);
      clearTimeout(back);
    };
  }, [open]);

  useEffect(() => () => clearTimeout(flyTimer.current), []);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (fly) return;
    startX.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    setDx(0);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragging) return;
    setDx(e.clientX - startX.current);
  };
  const onPointerUp = () => {
    if (!dragging) return;
    if (Math.abs(dx) > 70) fling(dx > 0 ? 1 : -1, 1);
    else {
      setDragging(false);
      setDx(0);
    }
  };

  return (
    <div className="flex flex-col items-center gap-7">
      <div
        role="group"
        aria-roledescription="carousel"
        aria-label="Projects"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="relative aspect-[3/4] w-[min(320px,60vw)] touch-pan-y select-none"
        style={{
          cursor: dragging ? "grabbing" : "grab",
          opacity: open ? 1 : 0,
          transform: `translateY(${open ? 0 : 60}px)`,
          transition: `opacity 480ms ${ease} 120ms, transform 640ms ${ease} 120ms`,
        }}
      >
        {projects.map((p, i) => {
          const pos = (i - deck + n) % n;
          let t: string;
          let o = 1;
          let tr = `transform 560ms ${ease}, opacity 360ms ${ease}`;
          if (!open) t = "rotate(0deg)";
          else if (pos === 0) {
            if (fly) {
              t = `translateX(${fly * 520}px) rotate(${fly * 18}deg)`;
              o = 0;
              tr = "transform 300ms ease-in, opacity 300ms ease-in";
            } else {
              t = `translateX(${dx}px) rotate(${-3 + dx * 0.06}deg)`;
              if (dragging) tr = "none";
            }
          } else if (pos === 1) t = `rotate(${5 - Math.min(Math.abs(dx), 120) * 0.06}deg) scale(0.97)`;
          else {
            t = "rotate(-8deg) scale(0.92)";
            o = 0;
          }
          if (!open && pos > 1) o = 0;
          const front = pos === 0;
          return (
            <div
              key={p.slug}
              aria-hidden={!front}
              className="absolute inset-0 overflow-hidden rounded-[28px] shadow-[0_24px_60px_rgba(0,0,0,0.16)]"
              style={{
                background: front ? "var(--deck-front, #ececf0)" : "var(--deck-back, #dcdce2)",
                zIndex: n - pos,
                opacity: o,
                transform: t,
                transition: tr,
                pointerEvents: front ? "auto" : "none",
              }}
            >
              {(p.card.kind === "image" || open) && pos <= 1 && (
                <MediaFill media={p.card} sizes="320px" noFrame={!open} />
              )}
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-5" style={revealStatic(open, 360)}>
        <button
          type="button"
          onClick={() => fling(-1, -1)}
          aria-label="Previous project"
          className="flex size-11 cursor-pointer items-center justify-center rounded-full text-ink hover:bg-hover-tint"
        >
          <ArrowLeft size={18} />
        </button>
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            onClose();
          }}
          className="min-w-[120px] text-center tracking-[0.24px] text-ink"
        >
          {projects[deck].title}
        </a>
        <button
          type="button"
          onClick={() => fling(1, 1)}
          aria-label="Next project"
          className="flex size-11 cursor-pointer items-center justify-center rounded-full text-ink hover:bg-hover-tint"
        >
          <ArrowRight size={18} />
        </button>
      </div>
      <span
        className="-mt-4 flex items-center gap-2 text-[13px] tracking-[0.24px] text-stone"
        style={revealStatic(open, 400)}
      >
        <HandSwipeLeft size={18} />
        Swipe to browse · {deck + 1} / {n}
      </span>
    </div>
  );
}

function revealStatic(open: boolean, delay: number): CSSProperties {
  return {
    opacity: open ? 1 : 0,
    transform: `translateY(${open ? 0 : 32}px)`,
    filter: `blur(${open ? 0 : 8}px)`,
    transition: `opacity 480ms ${ease} ${delay}ms, transform 620ms ${ease} ${delay}ms, filter 480ms ${ease} ${delay}ms`,
  };
}
