"use client";

import { useEffect, useRef, useState } from "react";

export const ARCHIVE_SRC = "/archive.html";

/**
 * Full-screen Archive. The page is the design export (public/archive.html),
 * shown in an iframe named "stg-archive" so it knows to message this page
 * to close or open About instead of navigating away.
 *
 * The export unpacks itself after loading, so the frame stays hidden behind
 * a loading state until its unpacking badge is gone.
 */
export function ArchiveOverlay({ open }: { open: boolean }) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const poll = useRef<ReturnType<typeof setInterval>>(undefined);

  useEffect(() => {
    if (open) return;
    clearInterval(poll.current);
    const t = setTimeout(() => setReady(false), 360);
    return () => clearTimeout(t);
  }, [open]);

  useEffect(() => () => clearInterval(poll.current), []);

  const onLoad = () => {
    clearInterval(poll.current);
    const started = Date.now();
    poll.current = setInterval(() => {
      let done = Date.now() - started > 15000;
      try {
        const doc = frameRef.current?.contentDocument;
        if (doc && !doc.getElementById("__bundler_loading")) done = true;
      } catch {
        done = true;
      }
      if (done) {
        clearInterval(poll.current);
        setReady(true);
      }
    }, 100);
  };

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
      {open && !ready && (
        <div role="status" className="absolute inset-0 grid place-items-center">
          <div className="flex flex-col items-center gap-4 text-sm tracking-[0.24px] text-white/60">
            <span className="size-6 animate-spin rounded-full border-2 border-white/20 border-t-white/70" />
            Loading archive…
          </div>
        </div>
      )}
      {open && (
        <iframe
          ref={frameRef}
          name="stg-archive"
          src={ARCHIVE_SRC}
          title="Archive"
          onLoad={onLoad}
          className="absolute inset-0 size-full border-0 bg-black"
          style={{ opacity: ready ? 1 : 0, transition: "opacity 300ms ease" }}
        />
      )}
    </div>
  );
}
