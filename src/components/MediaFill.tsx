import Image from "next/image";
import type { Media } from "@/data/projects";

type Props = {
  media: Media;
  alt?: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
};

/** Image or looping muted video that fills its positioned parent. */
export function MediaFill({ media, alt = "", sizes = "100vw", priority, className = "" }: Props) {
  const style = {
    objectFit: media.fit ?? "cover",
    objectPosition: media.position ?? "top",
    background: media.bg,
  } as const;

  if (media.kind === "video") {
    return (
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
    );
  }

  return (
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
}
