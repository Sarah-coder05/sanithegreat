"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "@phosphor-icons/react";
import { projects, type GalleryBlock, type Project } from "@/data/projects";
import { MediaFill, Spinner } from "./MediaFill";

type Props = {
  /** Index of the open project, or null when closed */
  index: number | null;
  onChange: (index: number) => void;
  onClose: () => void;
};

const SHEET_EASE = "cubic-bezier(0.65,0,0.35,1)";

/** Full-height case-study sheet that slides up over the page. */
export function ProjectSheet({ index, onChange, onClose }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  // Keep rendering the last project while the sheet animates out
  const [shown, setShown] = useState<number | null>(index);
  const [scrolled, setScrolled] = useState(false);
  const open = index !== null;
  if (index !== null && index !== shown) setShown(index);

  // Slide in / out with the Web Animations API
  const anim = useRef<Animation | null>(null);
  const wasOpen = useRef(false);
  useEffect(() => {
    const w = wrapRef.current;
    if (!w || open === wasOpen.current) return;
    wasOpen.current = open;
    anim.current?.cancel();
    const down = { transform: "translateY(100%)" };
    const up = { transform: "translateY(0%)" };
    if (open) {
      scrollRef.current?.scrollTo({ top: 0 });
      anim.current = w.animate([down, up], { duration: 720, easing: SHEET_EASE, fill: "both" });
    } else {
      const a = w.animate([up, down], { duration: 620, easing: SHEET_EASE, fill: "both" });
      a.onfinish = () => {
        setShown(null);
        setScrolled(false);
      };
      anim.current = a;
    }
  }, [open]);

  // Lock page scroll + Escape to close
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onChange((index! + 1) % projects.length);
      if (e.key === "ArrowLeft") onChange((index! - 1 + projects.length) % projects.length);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, index, onClose, onChange]);

  const onScroll = () => {
    const sc = scrollRef.current;
    if (!sc) return;
    const hero = sc.querySelector<HTMLElement>("[data-hero]");
    const on = sc.scrollTop > (hero ? hero.offsetHeight : 480);
    if (on !== scrolled) setScrolled(on);
  };

  const project = shown !== null ? projects[shown] : null;
  const n = projects.length;
  const cur = index ?? shown ?? 0;

  return (
    <>
      <div
        aria-hidden
        onClick={onClose}
        className="fixed inset-0 z-[200] bg-[rgba(25,28,31,0.4)] backdrop-blur-[8px]"
        style={{
          opacity: open ? 1 : 0,
          pointerEvents: open ? "auto" : "none",
          transition: `opacity ${open ? 720 : 620}ms ${SHEET_EASE}`,
        }}
      />
      <div
        ref={wrapRef}
        role="dialog"
        aria-modal="true"
        aria-label={project ? `${project.title} case study` : undefined}
        className="fixed inset-0 z-[201] overflow-hidden will-change-transform"
        style={{
          pointerEvents: open ? "auto" : "none",
          visibility: shown !== null ? "visible" : "hidden",
          transform: "translateY(100%)",
        }}
      >
        <div
          ref={scrollRef}
          onScroll={onScroll}
          onClick={(e) => e.target === e.currentTarget && onClose()}
          className="absolute inset-0 overflow-y-auto overscroll-contain py-3 sm:px-[clamp(12px,3vw,32px)] sm:py-6"
        >
          <div className="relative mx-auto min-h-full max-w-[1120px] overflow-hidden rounded-3xl bg-canvas">
            {/* Frosted band behind the close button once past the hero */}
            <div aria-hidden className="pointer-events-none sticky top-0 z-[2] h-0">
              <div
                className="absolute inset-x-0 top-0 h-[88px] overflow-hidden rounded-t-3xl backdrop-blur-[24px] transition-opacity duration-[240ms] ease-out-expo"
                style={{
                  opacity: scrolled ? 1 : 0,
                  background: "linear-gradient(180deg,var(--canvas-light) 0%,transparent 100%)",
                  maskImage: "linear-gradient(180deg,#000 0%,#000 55%,transparent 100%)",
                  WebkitMaskImage: "linear-gradient(180deg,#000 0%,#000 55%,transparent 100%)",
                }}
              />
            </div>
            <div className="pointer-events-none sticky top-3 z-[3] flex h-0 justify-end pr-3">
              <button
                type="button"
                onClick={onClose}
                aria-label="Close project"
                className="pointer-events-auto mt-3 flex size-11 cursor-pointer items-center justify-center rounded-full bg-plate text-ink backdrop-blur-[14px]"
              >
                <X size={18} />
              </button>
            </div>
            {project && <CaseStudy key={project.slug} project={project} />}
          </div>
        </div>

        <SheetArrow side="left" onClick={() => onChange((cur - 1 + n) % n)} />
        <SheetArrow side="right" onClick={() => onChange((cur + 1) % n)} />
      </div>
    </>
  );
}

function SheetArrow({ side, onClick }: { side: "left" | "right"; onClick: () => void }) {
  const Icon = side === "left" ? ArrowLeft : ArrowRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={side === "left" ? "Previous project" : "Next project"}
      className="absolute top-1/2 z-[5] flex size-[52px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white text-[#191c1f] transition-colors duration-200 ease-out-expo hover:bg-[#f4f4f4] active:bg-[#c9c9cd]"
      style={{ [side]: "clamp(8px,2vw,28px)" }}
    >
      <Icon size={20} />
    </button>
  );
}

function CaseStudy({ project: p }: { project: Project }) {
  return (
    <div className="flex flex-col">
      <div
        data-hero
        className={`relative w-full bg-tile ${p.heroRatio ? "" : "aspect-[4/3] sm:aspect-[2/1]"}`}
        style={p.heroRatio ? { aspectRatio: p.heroRatio } : undefined}
      >
        <MediaFill media={p.hero} alt={`${p.title} overview`} sizes="1120px" priority loader frameDelay={750} />
      </div>

      <div className="grid grid-cols-1 gap-x-[clamp(24px,6vw,96px)] gap-y-8 px-5 pt-8 pb-10 sm:px-[clamp(24px,4vw,40px)] sm:pt-12 sm:pb-14 desk:grid-cols-3">
        <div className="flex flex-col gap-5">
          <Meta label="Role" value={p.role} />
          <Meta label="Client" value={p.client} />
          {p.link && (
            <a
              href={p.link}
              target="_blank"
              rel="noopener"
              className="flex items-center gap-1.5 self-start rounded-full bg-ink px-[18px] py-2.5 text-[15px] tracking-[0.24px] text-canvas hover:opacity-85"
            >
              Live link
              <ArrowUpRight size={14} />
            </a>
          )}
        </div>
        <div className="-order-1 flex max-w-[620px] flex-col gap-0.5 desk:order-none desk:col-span-2">
          <h2 className="m-0 font-display text-[clamp(28px,5vw,36px)] font-medium tracking-[-0.03em] text-ink">
            {p.title}
          </h2>
          {p.desc && (
            <p className="m-0 font-display text-[clamp(24px,2.6vw,32px)] leading-[1.2] tracking-[-0.03em] text-balance text-body">
              {p.desc}
            </p>
          )}
          <p className="mt-2 pt-4 text-[17px] leading-[23px] tracking-[-0.15px] text-pretty whitespace-pre-line text-body">
            {p.body}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 px-3 pb-3">
        {p.gallery.map((block, i) => (
          <GalleryRow key={i} block={block} />
        ))}
      </div>
    </div>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[13px] tracking-[0.24px] text-body">{label}</span>
      <span className="text-lg text-ink">{value}</span>
    </div>
  );
}

const tile = "relative w-full overflow-hidden rounded-2xl bg-tile";

function GalleryRow({ block }: { block: GalleryBlock }) {
  if (block.type === "compare") return <CompareSlider {...block} />;
  if (block.type === "full")
    return (
      <div className={tile} style={{ aspectRatio: block.ratio }}>
        <MediaFill media={block.media} sizes="1100px" loader />
      </div>
    );
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-3">
      {block.items.map((m) => (
        <div key={m.src} className={tile} style={{ aspectRatio: block.ratio }}>
          <MediaFill media={m} sizes="(max-width: 640px) 100vw, 550px" loader />
        </div>
      ))}
    </div>
  );
}

/** Drag to reveal before/after. */
function CompareSlider({ ratio, before, after }: { ratio: string; before: string; after: string }) {
  const [pos, setPos] = useState(50);
  const [ready, setReady] = useState(0);
  const dragging = useRef(false);
  const set = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setPos(Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100)));
  };
  const pill =
    "absolute bottom-5 rounded-full bg-black px-3.5 py-2 text-sm font-semibold tracking-[0.24px] text-white";

  return (
    <div
      role="slider"
      aria-label="Before and after comparison"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pos)}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") setPos((p) => Math.max(0, p - 5));
        if (e.key === "ArrowRight") setPos((p) => Math.min(100, p + 5));
        e.stopPropagation();
      }}
      onPointerDown={(e) => {
        dragging.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        set(e);
      }}
      onPointerMove={(e) => {
        if (dragging.current || e.pointerType === "mouse") set(e);
      }}
      onPointerUp={() => (dragging.current = false)}
      onPointerCancel={() => (dragging.current = false)}
      className="relative w-full cursor-ew-resize touch-pan-y overflow-hidden rounded-2xl bg-white select-none"
      style={{ aspectRatio: ratio }}
    >
      <Image src={after} alt="After" fill sizes="1100px" draggable={false} onLoad={() => setReady((n) => n + 1)} className="object-cover object-top" />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <Image src={before} alt="Before" fill sizes="1100px" draggable={false} onLoad={() => setReady((n) => n + 1)} className="object-cover object-top" />
        <span className={`${pill} left-5`}>Before</span>
      </div>
      <span className={`${pill} right-5`}>After</span>
      <Spinner visible={ready < 2} />
      <div
        className="pointer-events-none absolute inset-y-0 -ml-px w-0.5 bg-white"
        style={{ left: `${pos}%` }}
      >
        <div className="absolute top-1/2 left-1/2 -mt-6 -ml-6 flex size-12 items-center justify-center gap-1 rounded-full bg-white text-lg leading-none text-black">
          <span>‹</span>
          <span>›</span>
        </div>
      </div>
    </div>
  );
}
