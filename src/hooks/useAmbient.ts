"use client";

import { useCallback, useEffect, useState } from "react";
import { site } from "@/data/site";
import {
  conditionFrom,
  formatTime,
  isNight,
  localHour,
  type Condition,
  type Weather,
} from "@/lib/sky";

const THEME_KEY = "stg-theme";

function readSavedTheme(): "dark" | "light" | null {
  try {
    const v = localStorage.getItem(THEME_KEY);
    return v === "dark" || v === "light" ? v : null;
  } catch {
    return null;
  }
}

function applyTheme(dark: boolean) {
  document.documentElement.dataset.theme = dark ? "dark" : "light";
}

/**
 * Local time, live weather and the day/night theme for the studio's city.
 * The theme follows local night-time unless the visitor picks one manually.
 */
export function useAmbient() {
  const [time, setTime] = useState("");
  const [hour, setHour] = useState<number | null>(null);
  const [wx, setWx] = useState<Weather | null>(null);
  const [dark, setDark] = useState(false);
  const [manual, setManual] = useState(false);

  // Clock + theme bootstrap (deferred one tick so SSR markup hydrates cleanly)
  useEffect(() => {
    const sync = () => {
      setTime(formatTime());
      setHour(localHour());
    };
    const boot = setTimeout(() => {
      const saved = readSavedTheme();
      const d = saved ? saved === "dark" : isNight();
      applyTheme(d);
      setDark(d);
      setManual(!!saved);
      sync();
    }, 0);
    const clock = setInterval(sync, 15_000);
    return () => {
      clearTimeout(boot);
      clearInterval(clock);
    };
  }, []);

  // Auto theme follows night-time when not manually set
  useEffect(() => {
    if (manual || hour === null) return;
    const d = isNight(hour);
    applyTheme(d);
    const t = setTimeout(() => setDark(d), 0);
    return () => clearTimeout(t);
  }, [hour, manual]);

  // Weather, refreshed every 15 minutes
  useEffect(() => {
    let alive = true;
    const { lat, lon } = site.coords;
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code&timezone=${encodeURIComponent(site.timeZone)}`;
    const load = async () => {
      try {
        const res = await fetch(url);
        const j = await res.json();
        const c = j.current;
        if (alive)
          setWx({
            temp: Math.round(c.temperature_2m),
            hum: c.relative_humidity_2m,
            code: c.weather_code,
          });
      } catch {
        if (alive) setWx(null);
      }
    };
    load();
    const id = setInterval(load, 15 * 60 * 1000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  const toggleTheme = useCallback(() => {
    setDark((prev) => {
      const d = !prev;
      try {
        localStorage.setItem(THEME_KEY, d ? "dark" : "light");
      } catch {}
      applyTheme(d);
      return d;
    });
    setManual(true);
  }, []);

  const setAuto = useCallback(() => {
    try {
      localStorage.removeItem(THEME_KEY);
    } catch {}
    const d = isNight();
    applyTheme(d);
    setDark(d);
    setManual(false);
  }, []);

  const condition: Condition = conditionFrom(wx);

  return {
    ready: hour !== null,
    time,
    hour: hour ?? 12,
    wx,
    condition,
    dark,
    manual,
    toggleTheme,
    setAuto,
  };
}

/** Inline script for <head>: sets the theme before first paint to avoid a flash. */
export const themeBootScript = `(function(){try{var s=localStorage.getItem('${THEME_KEY}');var h=Number(new Date().toLocaleString('en-US',{hour:'numeric',hour12:false,timeZone:'${site.timeZone}'}))%24;var d=s?s==='dark':(h>=19||h<6);document.documentElement.dataset.theme=d?'dark':'light';}catch(e){}})();`;
