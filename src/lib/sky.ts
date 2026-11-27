import { site } from "@/data/site";

export type Condition = "clear" | "dry" | "cold" | "rain" | "harmattan";
export type RGB = [number, number, number];

export type Weather = { temp: number; hum: number; code: number };

export type SkyConfig = {
  grad: string;
  cloud: RGB;
  shade: RGB;
  stars: number;
  sunA: number;
  sunC: RGB;
  dense: number;
};

/** Current hour (0–23) in the studio's time zone. */
export function localHour(): number {
  return (
    Number(
      new Date().toLocaleString("en-US", {
        hour: "numeric",
        hour12: false,
        timeZone: site.timeZone,
      }),
    ) % 24
  );
}

export function isNight(hour = localHour()): boolean {
  return hour >= 19 || hour < 6;
}

export function isGolden(hour = localHour()): boolean {
  return (hour >= 6 && hour < 8) || (hour >= 17 && hour < 19);
}

export function formatTime(): string {
  return new Date()
    .toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      timeZone: site.timeZone,
    })
    .replace("AM", "a.m.")
    .replace("PM", "p.m.");
}

export function conditionFrom(wx: Weather | null): Condition {
  if (!wx) return "clear";
  const c = wx.code;
  const month = new Date().getMonth();
  if ((c >= 51 && c <= 67) || (c >= 80 && c <= 82) || c >= 95) return "rain";
  if (wx.temp < 22) return "cold";
  if ((month >= 10 || month <= 1) && wx.hum < 55) return "harmattan";
  if (wx.hum < 40) return "dry";
  return "clear";
}

const G = (a: string, b: string, c: string, d: string) =>
  `linear-gradient(180deg,${a} 0%,${b} 38%,${c} 68%,${d} 100%)`;

type Palette = [string, RGB, RGB, number];

const DAY: Record<Condition, Palette> = {
  clear: [G("#6aa6ee", "#9cc7f4", "#cfe5fa", "#f1f8ff"), [255, 255, 255], [168, 198, 236], 0],
  dry: [G("#7fb3ef", "#b5d6f5", "#efe4cf", "#fbefdc"), [255, 250, 240], [228, 200, 160], 0],
  cold: [G("#a8c4e6", "#c9dcf1", "#e4edf8", "#f4f8fc"), [246, 250, 255], [182, 202, 228], 0],
  rain: [G("#8a97a8", "#a9b4c1", "#c8d0d9", "#dfe4ea"), [206, 212, 220], [138, 148, 164], 0],
  harmattan: [G("#d6b688", "#e2c9a2", "#ecdcc0", "#f4eadb"), [240, 226, 202], [198, 168, 128], 0],
};

const NIGHT: Record<Condition, Palette> = {
  clear: [G("#000000", "#01030f", "#06205f", "#5f9be0"), [226, 236, 255], [64, 96, 168], 1],
  dry: [G("#000000", "#02040e", "#0b2358", "#6f8fc0"), [232, 232, 240], [80, 96, 150], 1],
  cold: [G("#000000", "#030712", "#0c2448", "#5c86b8"), [210, 224, 246], [56, 86, 136], 0.85],
  rain: [G("#030507", "#0c1219", "#1c2633", "#37475a"), [78, 90, 106], [30, 36, 48], 0],
  harmattan: [G("#070503", "#140e08", "#2f2212", "#6a5232"), [124, 100, 70], [58, 44, 30], 0.25],
};

const GOLDEN: Palette = [
  G("#f2a77c", "#f6c6a2", "#fadfca", "#fff4ea"),
  [255, 242, 230],
  [232, 168, 138],
  0,
];

const SUN_ALPHA: Record<Condition, number> = {
  clear: 1,
  dry: 1,
  cold: 0.75,
  harmattan: 0.55,
  rain: 0.12,
};

export function skyConfig(cond: Condition, dark: boolean, hour = localHour()): SkyConfig {
  const golden = !dark && isGolden(hour) && (cond === "clear" || cond === "dry");
  const [grad, cloud, shade, stars] = golden ? GOLDEN : dark ? NIGHT[cond] : DAY[cond];
  return {
    grad,
    cloud,
    shade,
    stars,
    sunA: dark ? 0 : SUN_ALPHA[cond],
    sunC: golden ? [255, 196, 140] : cond === "harmattan" ? [255, 214, 160] : [255, 246, 220],
    dense: cond === "rain" ? 1.35 : cond === "dry" ? 0.7 : 1,
  };
}

export function conditionLabel(cond: Condition, dark: boolean, hour = localHour()): string {
  if (cond === "rain") return "Rain";
  if (cond === "cold") return "Cool";
  if (cond === "harmattan") return "Harmattan haze";
  if (cond === "dry") return "Dry heat";
  if (isGolden(hour)) return hour < 12 ? "Sunrise" : "Golden hour";
  return dark ? "Clear night" : "Clear skies";
}
