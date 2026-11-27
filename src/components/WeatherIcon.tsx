"use client";

import { CloudRain, MoonStars, Sun, SunDim, ThermometerCold, Wind } from "@phosphor-icons/react";
import type { Condition } from "@/lib/sky";

export function WeatherIcon({
  condition,
  dark,
  size = 18,
}: {
  condition: Condition;
  dark: boolean;
  size?: number;
}) {
  const Icon =
    condition === "rain"
      ? CloudRain
      : condition === "cold"
        ? ThermometerCold
        : condition === "harmattan"
          ? Wind
          : condition === "dry"
            ? SunDim
            : dark
              ? MoonStars
              : Sun;
  return <Icon size={size} aria-hidden />;
}
