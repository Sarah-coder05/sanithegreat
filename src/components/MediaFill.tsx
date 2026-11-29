"use client";

import { useEffect, useRef, useState } from "react";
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
};

/**
 * Image or looping muted video that fills its positioned parent. When the
 * media has an animated `frame`, it plays on top of the poster once loaded.
 */
export function MediaFill({ media, alt = "", sizes = "100vw", priority, className = "", noFrame }: Props) {
  const style = {
    objectFit: media.fit ?? "cover",
    objectPosition: media.position ?? "top",
    background: media.bg,
  } as const;

  const base =
    media.kind === "video" ? (
      <video
        src={media.src}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={alt || undefined}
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
        className={`pointer-events-none block ${className}`}
        style={style}
      />
    );

  if (!media.frame || noFrame) return base;
  return (
    <>
      {base}
      <FrameLayer src={media.frame} size={media.frameSize} title={alt} />
    </>
  );
}

/** Animated HTML embed. Fixed-size frames are scaled to cover the container. */
function FrameLayer({ src, size, title }: { src: string; size?: { w: number; h: number }; title: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState({ scale: 0, left: 0, top: 0 });
  const [loaded, setLoaded] = useState(false);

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
      {(!size || fit.scale > 0) && (
        <iframe
          src={src}
          title={title || "Animated preview"}
          loading="lazy"
          tabIndex={-1}
          onLoad={() => setLoaded(true)}
          className="absolute top-0 left-0 border-0 bg-white"
          style={
            size
              ? { left: fit.left, top: fit.top, width: size.w, height: size.h, transformOrigin: "0 0", transform: `scale(${fit.scale})` }
              : { width: "100%", height: "100%" }
          }
        />
      )}
    </div>
  );
}
