"use client";

import { useCallback, useState } from "react";
import { useAmbient } from "@/hooks/useAmbient";
import { conditionLabel } from "@/lib/sky";
import { site } from "@/data/site";
import { SkyBackground } from "./SkyBackground";
import { Header } from "./Header";
import { MenuOverlay } from "./MenuOverlay";
import { Hero } from "./Hero";
import { WorkRow } from "./WorkRow";
import { ProjectSheet } from "./ProjectSheet";

export function Portfolio() {
  const amb = useAmbient();
  const [menuOpen, setMenuOpen] = useState(false);
  const [project, setProject] = useState<number | null>(null);

  const openProject = useCallback((i: number) => {
    setMenuOpen(false);
    setProject(i);
  }, []);
  const closeProject = useCallback(() => setProject(null), []);

  const name = conditionLabel(amb.condition, amb.dark, amb.hour);
  const temp = amb.wx ? `${amb.wx.temp}°` : "";
  const weatherLine = amb.ready ? `${temp ? `${temp} · ` : ""}${name} in ${site.cityShort}` : "";

  return (
    <div className="relative flex min-h-screen flex-col text-ink">
      <SkyBackground condition={amb.condition} dark={amb.dark} hour={amb.hour} ready={amb.ready} />
      <Header
        dark={amb.dark}
        menuOpen={menuOpen}
        onToggleTheme={amb.toggleTheme}
        onToggleMenu={() => setMenuOpen((o) => !o)}
      />
      <MenuOverlay
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onOpenProject={openProject}
        time={amb.time}
        condition={amb.condition}
        dark={amb.dark}
        weatherLabel={temp || name}
        manualTheme={amb.manual}
        onAutoTheme={amb.setAuto}
      />
      <main className="contents">
        <Hero condition={amb.condition} dark={amb.dark} weatherLine={weatherLine} />
        <WorkRow active={!menuOpen && project === null} onOpen={openProject} />
      </main>
      <ProjectSheet index={project} onChange={setProject} onClose={closeProject} />
    </div>
  );
}
