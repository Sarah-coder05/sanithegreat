"use client";

/**
 * Full-screen Archive. The page is the design export (public/archive.html),
 * shown in an iframe named "stg-archive" so it knows to message this page
 * to close or open About instead of navigating away.
 */
export function ArchiveOverlay({ open }: { open: boolean }) {
  return (
    <div
      aria-hidden={!open}
      className="fixed inset-0 z-40 bg-black"
      style={{
        opacity: open ? 1 : 0,
        pointerEvents: open ? "auto" : "none",
        transition: "opacity 360ms cubic-bezier(0.16,1,0.3,1)",
      }}
    >
      {open && (
        <iframe
          name="stg-archive"
          src="/archive.html"
          title="Archive"
          className="absolute inset-0 size-full border-0 bg-black"
        />
      )}
    </div>
  );
}
