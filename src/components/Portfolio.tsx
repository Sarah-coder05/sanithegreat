"use client";

import { useCallback, useEffect, useState } from "react";
import { useAmbient } from "@/hooks/useAmbient";
import { conditionLabel } from "@/lib/sky";
import { site } from "@/data/site";
import { SkyBackground } from "./SkyBackground";
import { Header } from "./Header";
import { MenuOverlay } from "./MenuOverlay";
import { Hero } from "./Hero";
import { WorkRow } from "./WorkRow";
import { ProjectSheet } from "./ProjectSheet";
import { AboutPage } from "./AboutPage";
import { ArchiveOverlay } from "./ArchiveOverlay";

const ABOUT_HASH = "#about";

function setHash(hash: string) {
  try {
    history.replaceState(null, "", location.pathname + location.search + hash);
  } catch {}
}

export function Portfolio() {
  const amb = useAmbient();
  const [menuOpen, setMenuOpen] = useState(false);
  const [project, setProject] = useState<number | null>(null);
  const [about, setAbout] = useState(false);
  const [archive, setArchive] = useState(false);


  // Deep link: /#about opens the About page
  useEffect(() => {
    const sync = () => setAbout(location.hash === ABOUT_HASH);
    const t = setTimeout(sync, 0);
    window.addEventListener("hashchange", sync);
    return () => {
      clearTimeout(t);
      window.removeEventListener("hashchange", sync);
    };
  }, []);

  const openAbout = useCallback(() => {
    setMenuOpen(false);
    setProject(null);
    setAbout(true);
    setHash(ABOUT_HASH);
  }, []);
  // The Archive page runs in an iframe and asks to close or jump to About
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== location.origin) return;
      const type = (e.data as { type?: string } | null)?.type;
      if (type === "stg-close-archive") setArchive(false);
      if (type === "stg-open-about") {
        setArchive(false);
        openAbout();
      }
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, [openAbout]);

  const goHome = useCallback(() => {
    setMenuOpen(false);
    setAbout(false);
    if (location.hash === ABOUT_HASH) setHash("");
  }, []);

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
        onHome={goHome}
      />
      <AboutPage open={about} />
      <MenuOverlay
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onOpenAbout={openAbout}
        onOpenArchive={() => {
          setMenuOpen(false);
          setArchive(true);
        }}
        time={amb.time}
        condition={amb.condition}
        dark={amb.dark}
        weatherLabel={temp || name}
        manualTheme={amb.manual}
        onAutoTheme={amb.setAuto}
      />
      <main className="contents">
        <Hero condition={amb.condition} dark={amb.dark} weatherLine={weatherLine} />
        <WorkRow active={!menuOpen && !about && !archive && project === null} onOpen={openProject} />
      </main>
      <ArchiveOverlay open={archive} />
      <ProjectSheet index={project} onChange={setProject} onClose={closeProject} />
    </div>
  );
}
