"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { ArrowUpRight, EnvelopeSimple, LinkedinLogo, XLogo } from "@phosphor-icons/react";
import { site } from "@/data/site";

type Props = {
  open: boolean;
};

/** `icon` overrides the favicon lookup for sites without one */
type Ref = { label: string; href: string; domain: string; icon?: string };
type Entry = { title: string; sub: string; logo: string; refs: Ref[] };

const ease = "cubic-bezier(0.16,1,0.3,1)";

const recognition: Entry[] = [
  {
    title: "EuraTech",
    sub: "2023 FALC program in Lille, France",
    logo: "/logos/euratech.svg",
    refs: [
      {
        label: "La Gazette France article",
        href: "https://www.lagazettefrance.fr/article/les-enjeux-des-entreprises-de-la-fintech-sont-internationaux",
        domain: "lagazettefrance.fr",
      },
    ],
  },
  {
    title: "The Connected Awards",
    sub: "Exceptional Product Designer",
    logo: "/logos/connected-awards.svg",
    refs: [
      {
        label: "LinkedIn post",
        href: "https://www.linkedin.com/posts/thankyou-love-hospitality-share-6894595676475666432-1OQj/",
        domain: "linkedin.com",
      },
      { label: "Punch article", href: "https://punchng.com/firm-honours-74-tech-professionals/", domain: "punchng.com" },
    ],
  },
];

const otherProjects: Entry[] = [
  {
    title: "Kariyar",
    sub: "Kariyar connects women and girls at risk with trained responders, clinics and legal aid.",
    logo: "/logos/kariyar.svg",
    refs: [{ label: "Kariyar website", href: "https://www.kariyar.com/", domain: "kariyar.com", icon: "/logos/kariyar.svg" }],
  },
  {
    title: "CertifyTrusts",
    sub: "CertifyTrusts is an open-source platform for issuing secure, verifiable digital certificates and badges using blockchain technology.",
    logo: "/logos/certifytrusts.svg",
    refs: [{ label: "CertifyTrusts website", href: "https://certifytrusts.com/", domain: "certifytrusts.com" }],
  },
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
      {/* Soft blur under the floating nav while scrolling */}
      <div aria-hidden className="pointer-events-none sticky top-0 z-[2] h-0">
        <div
          className="absolute inset-x-0 top-0 h-28 backdrop-blur-[20px]"
          style={{
            background: "linear-gradient(180deg,var(--about-bg) 0%,transparent 100%)",
            maskImage: "linear-gradient(180deg,#000 0%,#000 55%,transparent 100%)",
            WebkitMaskImage: "linear-gradient(180deg,#000 0%,#000 55%,transparent 100%)",
          }}
        />
      </div>

      <div className="h-[84px] sm:h-[108px]" />
      <article className="mx-auto flex max-w-[640px] flex-col px-6 pt-[clamp(16px,6vw,48px)] pb-[120px]">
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
          <EntryList entries={recognition} />
        </Section>

        <Section title="Other Projects">
          <EntryList entries={otherProjects} />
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

function EntryList({ entries }: { entries: Entry[] }) {
  return (
    <div className="flex flex-col gap-7">
      {entries.map((e) => (
        <div key={e.title} className="flex items-start gap-4">
          <div className="grid size-16 flex-none place-items-center overflow-hidden rounded-[14px] bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element -- small local SVG logo */}
            <img src={e.logo} alt={e.title} className="block size-10 object-contain" />
          </div>
          <div className="flex min-w-0 flex-1 flex-col text-lg leading-[1.3]">
            <span>{e.title}</span>
            <span className="text-pretty text-stone">{e.sub}</span>
          </div>
          <div className="ml-auto flex flex-none gap-1.5 pt-0.5">
            {e.refs.map((r) => (
              <RefChip key={r.href} {...r} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/** Round link that swaps its arrow for the destination's favicon on hover. */
function RefChip({ label, href, domain, icon }: Ref) {
  const t = `240ms ${ease}`;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      aria-label={label}
      title={label}
      className="group relative grid size-9 place-items-center rounded-full border border-hairline transition-[transform,background-color] hover:scale-[1.08] hover:bg-white focus-visible:scale-[1.08] focus-visible:bg-white"
      style={{ transitionDuration: "240ms", transitionTimingFunction: ease }}
    >
      <ArrowUpRight
        size={18}
        className="absolute text-stone group-hover:translate-x-1.5 group-hover:-translate-y-1.5 group-hover:opacity-0 group-focus-visible:opacity-0"
        style={{ transition: `opacity 200ms ${ease}, transform ${t}` }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- remote favicon, decorative */}
      <img
        src={icon ?? `https://www.google.com/s2/favicons?domain=${domain}&sz=64`}
        alt=""
        loading="lazy"
        className="absolute size-5 scale-40 -rotate-20 rounded opacity-0 group-hover:scale-100 group-hover:rotate-0 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:rotate-0 group-focus-visible:opacity-100"
        style={{ transition: `opacity 200ms ${ease}, transform 280ms ${ease}` }}
      />
    </a>
  );
}
