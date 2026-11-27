import { site } from "@/data/site";
import { WeatherIcon } from "./WeatherIcon";
import type { Condition } from "@/lib/sky";

type Props = { condition: Condition; dark: boolean; weatherLine: string };

export function Hero({ condition, dark, weatherLine }: Props) {
  return (
    <section className="relative z-[1] flex min-h-[58vh] flex-col items-center justify-center gap-6 px-6 py-8 text-center sm:min-h-[649px]">
      <h1 className="m-0 max-w-[820px] font-display text-[clamp(36px,5vw,60px)] leading-[1.1] font-medium tracking-[-0.04em] text-balance text-ink">
        {site.headline}
      </h1>
      <p className="m-0 max-w-[760px] text-[clamp(16px,2.2vw,18px)] leading-normal tracking-[-0.09px] text-pretty text-body">
        {site.intro}
      </p>
      <div className="relative z-[1] flex items-center gap-2.5 rounded-full border border-hairline bg-plate py-2 pr-4 pl-3 text-sm tracking-[0.24px] text-ink backdrop-blur-[14px] transition-[border-color] duration-500">
        <WeatherIcon condition={condition} dark={dark} />
        <span>{weatherLine || " "}</span>
      </div>
    </section>
  );
}
