"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight } from "@phosphor-icons/react";
import { projects, type Project } from "@/data/projects";
import { MediaFill } from "./MediaFill";

/** Staggered card heights, as a fraction of the full 1080×1350 card */
const RHYTHM = [0.84, 1, 0.72, 1, 0.84];

type Props = {
  /** Wheel-to-horizontal scrolling is paused while overlays are open */
  active: boolean;
  onOpen: (index: number) => void;
};

/**
 * Horizontally scrolling row of project cards. Vertical wheel input is
 * converted into smooth horizontal momentum once the page can't scroll further.
 */
export function WorkRow({ active, onOpen }: Props) {
  const rowRef = useRef<HTMLElement>(null);
  const activeRef = useRef(active);
  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    let vel = 0;
    let raf = 0;
    const tick = () => {
      const row = rowRef.current;
      const step = vel * 0.18;
      vel -= step;
      if (row) row.scrollLeft -= step;
      if (Math.abs(vel) > 0.5) raf = requestAnimationFrame(tick);
      else {
        vel = 0;
        raf = 0;
      }
    };
    const onWheel = (e: WheelEvent) => {
      const row = rowRef.current;
      if (!activeRef.current || !row) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.deltaY === 0) return;
      const se = document.scrollingElement!;
      const pageScrolls = se.scrollHeight > window.innerHeight + 2;
      const atBottom = se.scrollTop + window.innerHeight >= se.scrollHeight - 2;
      // Only hijack when the page itself has nowhere left to go
      if (pageScrolls && !(e.deltaY > 0 && atBottom)) return;
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? window.innerHeight : 1;
      vel -= e.deltaY * unit * 1.2;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      window.removeEventListener("wheel", onWheel);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section
      ref={rowRef}
      aria-label="Selected work"
      // Centre the cards when they fit; "safe" keeps the first card reachable when they overflow
      style={{ justifyContent: "safe center" }}
      className="no-scrollbar relative z-[1] mt-auto flex items-end gap-3.5 overflow-x-auto px-4 pt-6 pb-8 sm:gap-6 sm:px-6 sm:py-14"
    >
      {projects.map((p, i) => (
        <ProjectCard
          key={p.slug}
          project={p}
          rhythm={RHYTHM[i % RHYTHM.length]}
          priority={i < 3}
          onOpen={() => onOpen(i)}
        />
      ))}
    </section>
  );
}

function ProjectCard({
  project,
  rhythm,
  priority,
  onOpen,
}: {
  project: Project;
  rhythm: number;
  priority: boolean;
  onOpen: () => void;
}) {
  const [hover, setHover] = useState(false);
  const pillRef = useRef<HTMLDivElement>(null);
  const follow = useRef<{ x: number; y: number; tx: number; ty: number } | null>(null);
  const raf = useRef(0);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  // "View case" pill eases toward the cursor
  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const box = e.currentTarget;
    const el = pillRef.current;
    if (!el) return;
    const r = box.getBoundingClientRect();
    const k = box.offsetWidth / r.width; // undo hover scale
    const tx = (e.clientX - r.left) * k;
    const ty = (e.clientY - r.top) * k;
    if (!follow.current) follow.current = { x: tx, y: ty, tx, ty };
    else Object.assign(follow.current, { tx, ty });
    const paint = () => {
      const F = follow.current!;
      el.style.transform = `translate3d(${F.x.toFixed(1)}px,${F.y.toFixed(1)}px,0)`;
    };
    paint();
    if (!raf.current) {
      const step = () => {
        const F = follow.current;
        if (!F) return void (raf.current = 0);
        F.x += (F.tx - F.x) * 0.16;
        F.y += (F.ty - F.y) * 0.16;
        paint();
        if (Math.abs(F.tx - F.x) < 0.1 && Math.abs(F.ty - F.y) < 0.1) raf.current = 0;
        else raf.current = requestAnimationFrame(step);
      };
      raf.current = requestAnimationFrame(step);
    }
  };

  const ease = "cubic-bezier(0.16,1,0.3,1)";

  return (
    <a
      href={`#${project.slug}`}
      onClick={(e) => {
        e.preventDefault();
        onOpen();
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className="flex w-[min(348px,78vw)] flex-none cursor-pointer flex-col gap-3.5 text-ink"
    >
      <div
        onMouseMove={onMouseMove}
        style={{ aspectRatio: `1080 / ${Math.round(1350 * rhythm)}` }}
        className="relative w-full overflow-hidden rounded-[20px] bg-tile transition-[transform,box-shadow] duration-[240ms] ease-out-expo hover:scale-[1.03] hover:shadow-[0_12px_32px_rgba(0,0,0,0.14)]"
      >
        <MediaFill
          media={project.card}
          alt={`${project.title} preview`}
          sizes="(max-width: 446px) 78vw, 348px"
          priority={priority}
          defer
        />
        <div
          ref={pillRef}
          aria-hidden
          className="pointer-events-none absolute top-0 left-0 z-[2] will-change-transform"
          style={{ transform: "translate(50%,50%)" }}
        >
          <div
            className="flex h-11 items-center gap-2 rounded-full bg-white px-5 tracking-[0.24px] whitespace-nowrap text-[#191c1f]"
            style={{
              transform: `translate(-50%,-50%) scale(${hover ? 1 : 0.7})`,
              opacity: hover ? 1 : 0,
              transition: `opacity 320ms ${ease}, transform 420ms ${ease}`,
            }}
          >
            View case
            <ArrowRight size={18} />
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-0.5 rounded-2xl bg-plate px-3.5 py-3 backdrop-blur-[14px] transition-colors duration-[1200ms]">
        <div className="flex items-center justify-between gap-3">
          <span className="text-lg leading-[1.4] tracking-[-0.09px] text-ink">{project.title}</span>
          {project.external && <ArrowUpRight size={18} aria-label="Has live site" />}
        </div>
        {project.desc && (
          <span className="leading-normal tracking-[0.24px] text-pretty text-body">{project.desc}</span>
        )}
      </div>
    </a>
  );
}
