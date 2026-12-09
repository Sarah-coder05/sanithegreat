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
  /**
   * Show the loader instead of the still image until the animated frame is
   * ready. The still only appears if the animation can't load.
   */
  loaderUntilFrame?: boolean;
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
  loaderUntilFrame,
}: Props) {
  const boxRef = useRef<HTMLSpanElement>(null);
  const armed = useArmed(boxRef, !!defer);
  const mediaRef = useRef<HTMLImageElement & HTMLVideoElement>(null);
  const phase = useLoadPhase(mediaRef, media.kind === "video");
  const [frame, setFrame] = useState<"pending" | "ready" | "failed">("pending");
  const hasFrame = !!media.frame && !noFrame;
  // Hide the still while its animation is on the way, so it doesn't read as a duplicate
  const waitForFrame = !!loaderUntilFrame && hasFrame && frame === "pending";
  const stillHidden = !!loaderUntilFrame && hasFrame && frame !== "failed";
  // (A running fade-in animation would override the hidden opacity, so skip it then)
  const fadeIn =
    (phase.state === "fade" && !stillHidden) || (loaderUntilFrame && frame === "failed")
      ? { animation: "stg-fade-in 360ms cubic-bezier(0.16,1,0.3,1)" }
      : undefined;
  const style = {
    objectFit: media.fit ?? "cover",
    objectPosition: media.position ?? "top",
    background: media.bg,
    ...(stillHidden ? { opacity: 0 } : null),
  } as const;

  const base =
    media.kind === "video" ? (
      <video
        ref={mediaRef}
        src={armed ? media.src : undefined}
        poster={media.poster}
        autoPlay
        muted
        loop
        playsInline
        preload={armed ? "auto" : "none"}
        aria-label={alt || undefined}
        onLoadedData={phase.onLoad}
        onError={phase.onLoad}
        className={`pointer-events-none absolute inset-0 block size-full ${className}`}
        style={{ ...style, ...fadeIn }}
      />
    ) : (
      <Image
        ref={mediaRef}
        src={media.src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        draggable={false}
        onLoad={phase.onLoad}
        onError={phase.onLoad}
        className={`pointer-events-none block ${className}`}
        style={{ ...style, ...fadeIn }}
      />
    );

  return (
    <>
      {/* Marker used to tell when this media nears the viewport */}
      <span ref={boxRef} aria-hidden className="pointer-events-none absolute inset-0" />
      {base}
      {media.frame && !noFrame && armed && (
        <FrameLayer
          src={media.frame}
          size={media.frameSize}
          title={alt}
          delay={frameDelay}
          onReady={() => setFrame("ready")}
          onFail={() => setFrame("failed")}
        />
      )}
      {/* A video's poster already fills the space while it loads */}
      {(waitForFrame || (phase.state === "loading" && !media.poster && !stillHidden)) && <Shimmer />}
    </>
  );
}

/**
 * Loading placeholder from the design: a soft grey highlight sweeping
 * across the media's space until it arrives.
 */
export function Shimmer() {
  return (
    <span
      role="status"
      aria-label="Loading"
      className="pointer-events-none absolute inset-0"
      style={{
        backgroundImage:
          "linear-gradient(100deg,rgba(128,128,128,0) 30%,rgba(128,128,128,0.16) 50%,rgba(128,128,128,0) 70%)",
        backgroundSize: "200% 100%",
        backgroundRepeat: "no-repeat",
        animation: "stg-shimmer 1.4s linear infinite",
      }}
    />
  );
}

/**
 * "loading" until the media arrives, then "fade" (fade in once). Media that is
 * already loaded when it mounts (e.g. cached) goes straight to "done".
 */
export function useLoadPhase(ref: RefObject<HTMLImageElement | HTMLVideoElement | null>, isVideo: boolean) {
  const [state, setState] = useState<"loading" | "fade" | "done">("loading");
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ready = isVideo
      ? (el as HTMLVideoElement).readyState >= 2
      : (el as HTMLImageElement).complete && (el as HTMLImageElement).naturalWidth > 0;
    if (ready) setTimeout(() => setState((s) => (s === "loading" ? "done" : s)), 0);
  }, [ref, isVideo]);
  return { state, onLoad: () => setState((s) => (s === "loading" ? "fade" : s)) };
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
  onReady,
  onFail,
}: {
  src: string;
  size?: { w: number; h: number };
  title: string;
  delay: number;
  onReady?: () => void;
  onFail?: () => void;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState({ scale: 0, left: 0, top: 0 });
  const [started, setStarted] = useState(delay === 0);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  // When the page can't be fetched (e.g. offline) the browser shows its own
  // error page, which is cross-origin. Detect that and keep the poster instead.
  const onLoad = () => {
    let ok = false;
    try {
      ok = !!frameRef.current?.contentDocument?.body;
    } catch {
      ok = false;
    }
    if (ok) {
      setLoaded(true);
      // Let the frame fade in over the loader rather than popping
      setTimeout(() => onReady?.(), 400);
    } else {
      setFailed(true);
      onFail?.();
    }
  };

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
      {started && !failed && (!size || fit.scale > 0) && (
        <iframe
          ref={frameRef}
          src={src}
          title={title || "Animated preview"}
          tabIndex={-1}
          onLoad={onLoad}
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
