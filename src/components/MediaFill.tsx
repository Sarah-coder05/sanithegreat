"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import Image from "next/image";
import type { Media } from "@/data/projects";

type Props = {
  media: Media;
  alt?: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  /** Skip the animated frame and show only the poster (e.g. hidden deck cards) */
  noFrame?: boolean;
  /**
   * Hold back heavy work (animated frames, video downloads) until the page has
   * finished loading and the media is near the viewport. Used for the home cards
   * so they don't compete with the first paint or with opening a project.
   */
  defer?: boolean;
  /** Wait this long before starting the animated frame (e.g. until a sheet has slid in) */
  frameDelay?: number;
  /** Show a spinner until the media has loaded */
  loader?: boolean;
};

/**
 * Image or looping muted video that fills its positioned parent. When the
 * media has an animated `frame`, it plays on top of the poster once loaded.
 */
export function MediaFill({
  media,
  alt = "",
  sizes = "100vw",
  priority,
  className = "",
  noFrame,
  defer,
  frameDelay = 0,
  loader,
}: Props) {
  const boxRef = useRef<HTMLSpanElement>(null);
  const armed = useArmed(boxRef, !!defer);
  const [loaded, setLoaded] = useState(false);
  const style = {
    objectFit: media.fit ?? "cover",
    objectPosition: media.position ?? "top",
    background: media.bg,
  } as const;

  const base =
    media.kind === "video" ? (
      <video
        src={armed ? media.src : undefined}
        poster={media.poster}
        autoPlay
        muted
        loop
        playsInline
        preload={armed ? "auto" : "none"}
        aria-label={alt || undefined}
        onLoadedData={() => setLoaded(true)}
        className={`pointer-events-none absolute inset-0 block size-full ${className}`}
        style={style}
      />
    ) : (
      <Image
        src={media.src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        draggable={false}
        onLoad={() => setLoaded(true)}
        className={`pointer-events-none block ${className}`}
        style={style}
      />
    );

  return (
    <>
      {/* Marker used to tell when this media nears the viewport */}
      <span ref={boxRef} aria-hidden className="pointer-events-none absolute inset-0" />
      {base}
      {media.frame && !noFrame && armed && (
        <FrameLayer src={media.frame} size={media.frameSize} title={alt} delay={frameDelay} />
      )}
      {loader && <Spinner visible={!loaded} />}
    </>
  );
}

/** Small centred ring shown while media loads. */
export function Spinner({ visible }: { visible: boolean }) {
  return (
    <span
      role="status"
      aria-label={visible ? "Loading" : undefined}
      className="pointer-events-none absolute inset-0 grid place-items-center"
      style={{ opacity: visible ? 1 : 0, transition: "opacity 300ms ease" }}
    >
      <span className="grid size-11 place-items-center rounded-full bg-black/45 backdrop-blur-md">
        <span className="size-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
      </span>
    </span>
  );
}

/* Deferred start: after page load, when near the viewport, one at a time */

let nextSlot = 0;
const STAGGER_MS = 600;

function afterPageLoad(cb: () => void) {
  if (document.readyState === "complete") {
    cb();
    return () => {};
  }
  window.addEventListener("load", cb, { once: true });
  return () => window.removeEventListener("load", cb);
}

function useArmed(ref: RefObject<HTMLElement | null>, defer: boolean) {
  const [armed, setArmed] = useState(!defer);

  useEffect(() => {
    if (!defer) return;
    const el = ref.current;
    if (!el) return;
    let timer: ReturnType<typeof setTimeout>;
    let io: IntersectionObserver | undefined;

    const offLoad = afterPageLoad(() => {
      io = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          io?.disconnect();
          const now = performance.now();
          const at = Math.max(now + 300, nextSlot);
          nextSlot = at + STAGGER_MS;
          timer = setTimeout(() => setArmed(true), at - now);
        },
        { rootMargin: "200px" },
      );
      io.observe(el);
    });

    return () => {
      offLoad();
      io?.disconnect();
      clearTimeout(timer);
    };
  }, [defer, ref]);

  return armed;
}

/** Animated HTML embed. Fixed-size frames are scaled to cover the container. */
function FrameLayer({
  src,
  size,
  title,
  delay,
}: {
  src: string;
  size?: { w: number; h: number };
  title: string;
  delay: number;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState({ scale: 0, left: 0, top: 0 });
  const [started, setStarted] = useState(delay === 0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (delay === 0) return;
    const t = setTimeout(() => setStarted(true), delay);
    return () => clearTimeout(t);
  }, [delay]);

  useEffect(() => {
    const box = boxRef.current;
    if (!box || !size) return;
    // Cover the box (like object-fit: cover) and centre the overflow
    const ro = new ResizeObserver(([e]) => {
      const { width: w, height: h } = e.contentRect;
      const scale = Math.max(w / size.w, h / size.h);
      setFit({ scale, left: Math.round((w - size.w * scale) / 2), top: Math.round((h - size.h * scale) / 2) });
    });
    ro.observe(box);
    return () => ro.disconnect();
  }, [size]);

  return (
    <div
      ref={boxRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{ opacity: loaded ? 1 : 0, transition: "opacity 400ms ease" }}
    >
      {started && (!size || fit.scale > 0) && (
        <iframe
          src={src}
          title={title || "Animated preview"}
          tabIndex={-1}
          onLoad={() => setLoaded(true)}
          className="absolute top-0 left-0 border-0 bg-white"
          style={
            size
              ? {
                  left: fit.left,
                  top: fit.top,
                  width: size.w,
                  height: size.h,
                  transformOrigin: "0 0",
                  transform: `scale(${fit.scale})`,
                }
              : { width: "100%", height: "100%" }
          }
        />
      )}
    </div>
  );
}
