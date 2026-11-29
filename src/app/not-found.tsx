import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/data/site";
import { NotFoundGame } from "@/components/NotFoundGame";

export const metadata: Metadata = {
  title: `Page not found · ${site.name}`,
};

export default function NotFound() {
  return (
    <div data-screen-label="404" className="flex min-h-screen flex-col bg-about text-ink">
      <header className="sticky top-0 z-10 flex justify-center px-3 pt-3 sm:px-4 sm:pt-6">
        <nav className="w-full max-w-[488px] rounded-full border border-hairline bg-plate backdrop-blur-[20px] backdrop-saturate-[160%]">
          <div className="flex h-[60px] items-center justify-between pr-2 pl-6">
            <Link
              href="/"
              className="font-display text-xl font-medium tracking-[-0.18px] whitespace-nowrap text-ink hover:no-underline"
            >
              {site.name}
            </Link>
            <Link
              href="/"
              className="flex h-11 items-center rounded-full bg-ink px-5 text-[15px] tracking-[0.24px] whitespace-nowrap text-about hover:opacity-[0.86]"
            >
              Back home
            </Link>
          </div>
        </nav>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center gap-7 px-5 pt-6 pb-14 text-center">
        <div className="flex max-w-[520px] flex-col items-center gap-3">
          <h1 className="m-0 font-display text-[clamp(32px,6vw,44px)] leading-[1.05] font-medium tracking-[-0.04em] text-balance">
            This page went missing
          </h1>
          <p className="m-0 text-[17px] leading-[1.45] text-pretty text-stone">
            The link may be old or mistyped. While you’re here, help Nibble find the projects. Move your cursor or
            finger to steer.
          </p>
        </div>

        <NotFoundGame />

        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-[15px] tracking-[0.24px]">
          <Link href="/" className="hover:underline">
            Selected work
          </Link>
          <Link href="/#about" className="hover:underline">
            About
          </Link>
          <a href={`mailto:${site.email}`} className="hover:underline">
            Contact
          </a>
        </div>
      </main>
    </div>
  );
}
