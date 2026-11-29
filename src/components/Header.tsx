"use client";

import { useEffect, useState } from "react";
import { site } from "@/data/site";

const ease = "cubic-bezier(0.16,1,0.3,1)";

type Props = {
  dark: boolean;
  menuOpen: boolean;
  onToggleTheme: () => void;
  onToggleMenu: () => void;
  onHome: () => void;
};

/** Floating glass nav pill. Widens when the menu opens. */
export function Header({ dark, menuOpen, onToggleTheme, onToggleMenu, onHome }: Props) {
  return (
    <header className="pointer-events-none sticky top-0 z-10 flex justify-center px-3 pt-3 sm:px-4 sm:pt-6">
      <nav
        className="pointer-events-auto relative w-full overflow-hidden rounded-full border text-ink"
        style={{
          maxWidth: menuOpen ? 1040 : 488,
          background: menuOpen ? "transparent" : "var(--plate)",
          borderColor: menuOpen ? "transparent" : "var(--hairline-light)",
          backdropFilter: `blur(${menuOpen ? 0 : 20}px) saturate(160%)`,
          WebkitBackdropFilter: `blur(${menuOpen ? 0 : 20}px) saturate(160%)`,
          transition: `max-width 480ms ${ease}, background-color 360ms ${ease}, border-color 360ms ${ease}`,
        }}
      >
        <div className="relative flex h-[60px] items-center justify-between pr-4 pl-6">
          <NameSwap onHome={onHome} />
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
              className="flex size-10 cursor-pointer items-center justify-center rounded-full hover:bg-hover-tint"
            >
              <SunMoonIcon dark={dark} />
            </button>
            <button
              type="button"
              onClick={onToggleMenu}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              className="flex size-10 cursor-pointer items-center justify-center rounded-full hover:bg-hover-tint"
            >
              <span className="relative block h-3.5 w-5">
                {[0, 1].map((i) => (
                  <span
                    key={i}
                    className="absolute left-0 h-0.5 w-5 rounded-sm bg-ink"
                    style={{
                      top: menuOpen ? 6 : i === 0 ? 2 : 10,
                      transform: `rotate(${menuOpen ? (i === 0 ? 45 : -45) : 0}deg)`,
                      transition: `top 300ms ${ease}, transform 380ms ${ease} 60ms`,
                    }}
                  />
                ))}
              </span>
            </button>
          </div>
        </div>
      </nav>
    </header>
  );
}

/** Alternates between full name and handle every 5s with a blur-slide. */
function NameSwap({ onHome }: { onHome: () => void }) {
  const [alt, setAlt] = useState(false);
  useEffect(() => {
    const id = setInterval(() => setAlt((a) => !a), 5000);
    return () => clearInterval(id);
  }, []);

  const tr = `opacity 520ms ${ease}, transform 520ms ${ease}, filter 520ms ${ease}`;
  const style = (shown: boolean, from: number) => ({
    opacity: shown ? 1 : 0,
    transform: `translateY(${shown ? 0 : from}px)`,
    filter: `blur(${shown ? 0 : 4}px)`,
    transition: tr,
  });

  return (
    <a
      href="#"
      onClick={(e) => {
        e.preventDefault();
        onHome();
      }}
      aria-label={site.name}
      className="relative grid font-display text-xl font-medium tracking-[-0.18px] text-ink"
    >
      <span className="whitespace-nowrap [grid-area:1/1]" style={style(!alt, -10)}>
        {site.name}
      </span>
      <span aria-hidden className="whitespace-nowrap [grid-area:1/1]" style={style(alt, 10)}>
        {site.handle}
      </span>
    </a>
  );
}

/** Sun with rays that morphs into a crescent moon. */
function SunMoonIcon({ dark }: { dark: boolean }) {
  return (
    <span
      className="relative block size-6"
      style={{
        transform: `rotate(${dark ? -40 : 90}deg)`,
        transition: `transform 700ms ${ease}`,
      }}
    >
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => (
        <span
          key={a}
          className="absolute top-px left-[11px] h-1 w-0.5 rounded-sm bg-ink"
          style={{
            transformOrigin: "1px 11px",
            transform: `rotate(${a}deg) scaleY(${dark ? 0 : 1})`,
            opacity: dark ? 0 : 1,
            transition: `transform 500ms ${ease} ${dark ? 0 : 120 + i * 30}ms, opacity 400ms ${ease} ${dark ? 0 : 120 + i * 30}ms`,
          }}
        />
      ))}
      <span
        className="absolute top-1/2 left-1/2 -translate-1/2 overflow-hidden rounded-full bg-ink"
        style={{
          width: dark ? 18 : 10,
          height: dark ? 18 : 10,
          transition: `width 600ms ${ease}, height 600ms ${ease}`,
        }}
      >
        <span
          className="absolute size-full rounded-full bg-canvas"
          style={{
            top: dark ? -4 : -14,
            left: dark ? 6 : 14,
            transition: `top 600ms ${ease}, left 600ms ${ease}, background-color 500ms`,
          }}
        />
      </span>
    </span>
  );
}
