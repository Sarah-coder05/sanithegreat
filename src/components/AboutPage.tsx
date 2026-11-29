"use client";

import { useEffect, useRef, type ReactNode } from "react";
import {
  ArrowUpRight,
  EnvelopeSimple,
  GraduationCap,
  LinkedinLogo,
  Trophy,
  XLogo,
} from "@phosphor-icons/react";
import { site } from "@/data/site";

type Props = {
  open: boolean;
};

const ease = "cubic-bezier(0.16,1,0.3,1)";

const recognition = [
  { title: "Euratech", sub: "Alumnus", icon: <GraduationCap size={28} /> },
  { title: "The Connected Awards", sub: "Exceptional Product Designer", icon: <Trophy size={28} /> },
];

const connect = [
  { label: "X", href: site.socials[0].href, icon: <XLogo size={22} />, external: true },
  { label: "LinkedIn", href: site.socials[1].href, icon: <LinkedinLogo size={22} />, external: true },
  { label: "Email", href: `mailto:${site.email}`, icon: <EnvelopeSimple size={22} />, external: false },
];

/** Full-screen About page that fades up over the home view. */
export function AboutPage({ open }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (open) ref.current?.scrollTo({ top: 0 });
  }, [open]);

  return (
    <div
      ref={ref}
      aria-hidden={!open}
      inert={!open}
      data-screen-label="About"
      className="fixed inset-0 z-[8] overflow-y-auto bg-about text-ink"
      style={{
        opacity: open ? 1 : 0,
        pointerEvents: open ? "auto" : "none",
        transform: `translateY(${open ? 0 : 24}px)`,
        transition: `opacity 420ms ${ease}, transform 520ms ${ease}`,
      }}
    >
      <div className="h-[84px] sm:h-[108px]" />
      <article className="mx-auto flex max-w-[560px] flex-col px-6 pt-[clamp(16px,6vw,48px)] pb-[120px]">
        <h1 className="m-0 font-display text-[clamp(32px,6vw,40px)] leading-[1.05] font-medium tracking-[-0.04em] text-balance">
          {site.headline}
        </h1>
        <div className="mt-11 flex flex-col gap-6 text-lg leading-[1.4] tracking-[0.1px] text-pretty">
          <p className="m-0">{site.description}</p>
          <p className="m-0">
            An alumnus of Euratech and recipient of The Connected Awards’ Exceptional Product Designer honor for my
            work in Africa’s tech ecosystem.
          </p>
        </div>

        <Section title="Recognition">
          <div className="flex flex-col gap-7">
            {recognition.map((r) => (
              <Row key={r.title} icon={r.icon} title={r.title} sub={r.sub} />
            ))}
          </div>
        </Section>

        <Section title="Connect" gap="mb-8">
          <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-2.5">
            {connect.map((c) => (
              <a
                key={c.label}
                href={c.href}
                target={c.external ? "_blank" : undefined}
                rel={c.external ? "noopener" : undefined}
                className="flex min-w-0 items-center gap-3 rounded-[20px] border border-ink/8 bg-about-card px-3.5 py-3 text-ink transition-transform duration-200 ease-out-expo hover:-translate-y-0.5"
              >
                <span className="flex size-11 flex-none items-center justify-center rounded-xl bg-about">{c.icon}</span>
                <span className="min-w-0 flex-1 truncate text-[17px]">{c.label}</span>
                <ArrowUpRight size={18} className="flex-none text-stone" />
              </a>
            ))}
          </div>
        </Section>
      </article>
    </div>
  );
}

function Section({ title, gap = "mb-10", children }: { title: string; gap?: string; children: ReactNode }) {
  return (
    <>
      <div className="mt-[88px] mb-14 h-px bg-ink/10" />
      <h2 className={`m-0 font-display text-[22px] font-semibold tracking-[-0.01em] ${gap}`}>{title}</h2>
      {children}
    </>
  );
}

function Row({ icon, title, sub }: { icon: ReactNode; title: string; sub: string }) {
  return (
    <div className="flex items-start gap-4">
      <div className="flex size-16 flex-none items-center justify-center rounded-[14px] bg-about-card text-ink">
        {icon}
      </div>
      <div className="flex flex-col pt-1.5 text-lg leading-[1.3]">
        <span>{title}</span>
        <span className="text-stone">{sub}</span>
      </div>
    </div>
  );
}
