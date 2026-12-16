import SkillUpCtaLink from "@/components/SkillUpCtaLink";
import SectionKicker from "./SectionKicker";
import { experienceItems } from "./content";

export default function Experience() {
  return (
    <section
      className="grid gap-10 border-b border-brand-ink/15 bg-brand-sun px-[5%] py-[88px] text-brand-ink lg:grid-cols-[0.95fr_1.05fr] lg:gap-[11%] lg:px-[max(5%,calc((100%-1120px)/2))]"
      id="experience"
    >
      <div>
        <div className="[&>div]:border-brand-ink/20 [&>div]:text-brand-ink/65">
          <SectionKicker label="THE EXPERIENCE" />
        </div>

        <h2 className="mt-10 font-hero text-[clamp(42px,6vw,76px)] font-[950] uppercase leading-[0.86] tracking-[-0.085em] text-balance">
          COME CURIOUS.
          <br />
          <span className="text-brand-forest">LEAVE CHARGED.</span>
        </h2>

        <p className="mt-5 max-w-[280px] text-[13px] leading-[1.7] text-brand-ink/70">
          A full day of ideas, hands-on discovery and the kind of conversations
          that stick with you.
        </p>

        <SkillUpCtaLink
          className="mt-8 inline-flex items-center gap-3 bg-brand-ink px-6 py-3 text-[10px] font-extrabold uppercase tracking-[0.03em] text-white transition-colors hover:bg-brand-forest"
          paidLabel={
            <>
              Open my dashboard <span aria-hidden="true">↗</span>
            </>
          }
          payLaterLabel={
            <>
              Continue payment <span aria-hidden="true">↗</span>
            </>
          }
        >
          Save your spot <span aria-hidden="true">↗</span>
        </SkillUpCtaLink>
      </div>

      <div className="border-brand-ink/20 lg:border-l lg:pl-7">
        <div className="mb-8 flex items-end gap-4">
          <strong className="font-hero text-[clamp(48px,5.5vw,72px)] font-[950] leading-[0.85] tracking-[-0.09em]">
            1,000
          </strong>
          <span className="pb-1 text-[9px] font-extrabold uppercase leading-[1.5] tracking-[0.12em] text-brand-forest">
            EXPECTED
            <br />
            PARTICIPANTS
          </span>
        </div>

        <ul className="m-0 list-none p-0">
          {experienceItems.map((item, index) => (
            <li
              key={item}
              className="flex items-start gap-4 border-t border-brand-ink/20 py-3 text-[12px] font-bold leading-[1.55] text-brand-ink"
            >
              <span className="mt-0.5 min-w-[18px] text-[8px] font-extrabold tracking-[0.08em] text-brand-forest">
                {String(index + 1).padStart(2, "0")}
              </span>
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
