export type Media = {
  src: string;
  kind: "image" | "video";
  /** CSS object-fit, defaults to cover */
  fit?: "cover" | "contain";
  /** CSS object-position, defaults to top */
  position?: string;
  /** Background behind media (visible with `contain`) */
  bg?: string;
  /** Still frame shown while a video loads */
  poster?: string;
  /** Animated HTML embed played over the poster */
  frame?: string;
  /** Native size of a fixed-size frame; it is scaled to fit. Omit to fill. */
  frameSize?: { w: number; h: number };
};

export type GalleryBlock =
  | { type: "full"; ratio: string; media: Media }
  | { type: "pair"; ratio: string; items: [Media, Media] }
  | { type: "compare"; ratio: string; before: string; after: string };

export type Project = {
  slug: string;
  title: string;
  /** Short line shown under the title on cards */
  desc?: string;
  role: string;
  client: string;
  link?: string;
  /** Show the ↗ marker on the card */
  external?: boolean;
  card: Media;
  hero: Media;
  /** Hero aspect ratio; falls back to 4/3 on mobile, 2/1 on desktop */
  heroRatio?: string;
  body: string;
  gallery: GalleryBlock[];
};

const img = (src: string, extra: Partial<Media> = {}): Media => ({
  src,
  kind: "image",
  ...extra,
});
const CARD_FRAME = { w: 1080, h: 1350 };
const cardFrame = (slug: string) => ({ frame: `/embeds/${slug}-card.html?embed=1`, frameSize: CARD_FRAME });
const heroFrame = (slug: string) => ({ frame: `/embeds/${slug}-overview.html?embed=1` });

const vid = (src: string, extra: Partial<Media> = {}): Media => ({
  src,
  kind: "video",
  ...extra,
});

export const projects: Project[] = [
  {
    slug: "velocity",
    title: "Velocity Website Redesign",
    role: "Consulting Designer",
    client: "Velocity Website Redesign",
    link: "https://velocity.africa/",
    external: true,
    card: img("/media/velocity-after.webp", cardFrame("velocity")),
    hero: img("/media/velocity-after.webp", { fit: "contain", bg: "#fff", ...heroFrame("velocity") }),
    heroRatio: "1920/960",
    body: "Velocity Digital is a seed stage investment firm backing African founders building the infrastructure for trade, work, and payments. This project reimagined the brand and website experience to better express the fund’s conviction, credibility, and hands on support for early stage founders.\n\nThe redesign needed to communicate clarity, trust, speed, and conviction, while making the fund’s thesis, investment focus, and application process easier for early stage founders to understand.",
    gallery: [
      {
        type: "compare",
        ratio: "3200/3361",
        before: "/media/velocity-before.webp",
        after: "/media/velocity-after.webp",
      },
      {
        type: "pair",
        ratio: "1745/1623",
        items: [img("/media/velocity-lanyard.webp"), img("/media/velocity-bottles.webp")],
      },
      { type: "full", ratio: "2400/1758", media: img("/media/velocity-billboard.webp") },
      {
        type: "full",
        ratio: "3600/2025",
        media: img("/media/velocity-funding-billboard.webp", { position: "center" }),
      },
    ],
  },
  {
    slug: "vollapay",
    title: "VollaPay",
    role: "Senior Designer/Co-founder",
    client: "VollaPay",
    external: true,
    card: img("/media/volla-dark.webp", cardFrame("vollapay")),
    hero: img("/media/volla-dark.webp", { fit: "contain", bg: "#fff", ...heroFrame("vollapay") }),
    body: "Volla is a dependable and secure way to send money across the globe. We incorporate innovative tools to ensure that global transactions are now simpler and more convenient than ever. Whether you need to pay tuition fees overseas, transfer funds to your loved ones in Africa, or conduct international currency exchanges, Volla has got you covered.",
    gallery: [
      {
        type: "full",
        ratio: "16/9",
        media: vid("/media/volla-homepage-v2.mp4", {
          fit: "contain",
          position: "center top",
          bg: "#fff",
        }),
      },
      {
        type: "pair",
        ratio: "1/1",
        items: [img("/media/volla-dark.webp"), img("/media/volla-light.webp")],
      },
      {
        type: "full",
        ratio: "2576/1449",
        media: img("/media/volla-banner.webp", { fit: "contain", bg: "#E8ECF4" }),
      },
    ],
  },
  {
    slug: "kamapay",
    title: "KamaPay",
    role: "Senior Product Designer",
    client: "KamaPay",
    link: "https://app.ma2x.fr/kamapay/",
    external: true,
    card: img("/media/kamapay-laptop.webp", cardFrame("kamapay")),
    hero: img("/media/kamapay-laptop.webp", { fit: "contain", bg: "#fff", ...heroFrame("kamapay") }),
    heroRatio: "1920/960",
    body: "KamaPay is a cross-border payments platform for African individuals and businesses. It simplifies digital commerce through card payment processing, mobile wallets, payment links, and e-voucher tools—helping merchants accept payments, consumers transact conveniently, and businesses manage payments across more than 25 African markets.",
    gallery: [
      {
        type: "full",
        ratio: "16/10.5",
        media: img("/media/kamapay-laptop.webp", { position: "50% 42%", bg: "#fff" }),
      },
      {
        type: "pair",
        ratio: "2214/2772",
        items: [
          img("/media/kama-form-tilt.webp"),
          img("/media/kama-history-tilt.webp"),
        ],
      },
    ],
  },
  {
    slug: "swipas",
    title: "Swipas",
    role: "Founder/Designer",
    client: "Swipas",
    link: "https://www.swipas.com/",
    external: true,
    card: vid("/media/swipas-card.mp4", { poster: "/media/swipas-01.webp" }),
    hero: vid("/media/swipas-overview.mp4", { fit: "contain", position: "center", bg: "#000", poster: "/media/swipas-03.webp" }),
    body: "Swipas is a local marketplace for secondhand items where every listing ends in 24 hours. Buyers swipe through items for sale nearby, make offers, and pay through escrow that is only released after they inspect the item in person.",
    gallery: [
      { type: "full", ratio: "16/9", media: img("/media/swipas-wide.webp", { position: "center" }) },
      {
        type: "pair",
        ratio: "1/1",
        items: [img("/media/swipas-1.webp"), img("/media/swipas-2.webp")],
      },
      {
        type: "pair",
        ratio: "1/1",
        items: [img("/media/swipas-3.webp"), img("/media/swipas-4.webp")],
      },
    ],
  },
  {
    slug: "edusproute",
    title: "Edusproute",
    role: "Senior Principal Designer/Co-founder",
    client: "Edusproute",
    link: "https://www.edusproute.com/",
    external: true,
    card: img("/media/edu-g-welcome.webp", cardFrame("edusproute")),
    hero: img("/media/edu-g-welcome.webp", { fit: "contain", bg: "#fff", ...heroFrame("edusproute") }),
    heroRatio: "1920/960",
    body: "Edusproute is an edtech platform that provides practical, beginner friendly tech programs and mentorship to help Africans transition into in demand digital careers such as product design, product management, backend development, and data related roles. The platform offers structured learning tracks, cohort based programs, and mentorship experiences, combining self paced content, live sessions, and community support.",
    gallery: [
      {
        type: "full",
        ratio: "4320/2700",
        media: img("/media/edu-g-welcome.webp", { position: "50% 28%", bg: "#fff" }),
      },
      {
        type: "full",
        ratio: "4320/3000",
        media: img("/media/edu-g-courses.webp", { bg: "#fff" }),
      },
      {
        type: "full",
        ratio: "4320/3420",
        media: img("/media/edu-g-jobs.webp", { bg: "#fff" }),
      },
      {
        type: "pair",
        ratio: "1/1",
        items: [
          img("/media/edu-ad-earning.webp"),
          img("/media/edu-ad-voice.webp"),
        ],
      },
    ],
  },
  {
    slug: "velocity-impact-report",
    title: "Velocity 2025 Impact Report",
    role: "Consulting Designer",
    client: "Velocity Africa",
    link: "https://velocity.africa/insights/2025-impact-report",
    external: true,
    card: img("/media/impact/impact-card.webp"),
    // The animated header isn't exported yet; the slide collage stands in
    hero: img("/media/impact/impact-wall.webp", { position: "center" }),
    heroRatio: "1920/960",
    body: "The Velocity 2025 Impact Report presents the fund’s year in a clear, visual story: the founders it backed, the progress across its portfolio, and the impact of its hands-on support for early-stage African companies.",
    gallery: [
      {
        type: "full",
        ratio: "2400/1415",
        media: img("/media/impact/impact-wall.webp", { position: "center" }),
      },
      { type: "full", ratio: "2568/1632", media: img("/media/impact/impact-laptop.webp") },
      {
        type: "full",
        ratio: "1792/1390",
        media: img("/media/impact/impact-mobile.webp", { bg: "#f2f2f4" }),
      },
    ],
  },
];
