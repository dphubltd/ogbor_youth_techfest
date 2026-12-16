import Link from "next/link";
import SkillUpCtaLink from "@/components/SkillUpCtaLink";
import SectionKicker from "./SectionKicker";

const tracks = [
  "Digital Marketing",
  "Graphic Design",
  "AI Video/Image Generation",
  "Web Development",
  "Data Analytics",
  "Video Editing",
];

const dates = [
  { label: "Programme start", value: "January 2027" },
  { label: "Programme ends", value: "February 2027" },
  { label: "Duration", value: "8 Saturdays" },
  { label: "Participation fee", value: "₦20,000" },
];

export default function SkillUp() {
  return (
    <section className="bg-brand-sun px-[5%] py-[88px] text-brand-ink lg:px-[max(5%,calc((100%-1120px)/2))]" id="skill-up">
      <SectionKicker
        label="SKILL-UP OGBOR HILL"
        right="POST-EVENT DIGITAL EMPOWERMENT INITIATIVE"
      />

      <div className="mb-10 mt-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
        <h2 className="font-hero text-[clamp(42px,6vw,76px)] font-[950] uppercase leading-[0.86] tracking-[-0.085em]">
          8 SATURDAYS.
          <br />
          <span className="text-brand-forest">6 DIGITAL SKILLS.</span>
        </h2>
        <p className="max-w-[360px] text-[13px] leading-[1.7] text-black/65">
          Empowering 1,000 young people across Ogbor Hill with practical,
          marketable digital skills and real opportunities after Ogbor Youth
          Tech Fest.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {dates.map((item) => (
          <article
            key={item.label}
            className="border border-black bg-white p-5 shadow-[6px_6px_0_#000]"
          >
            <p className="m-0 text-[8px] font-black uppercase tracking-[0.12em] text-black/55">
              {item.label}
            </p>
            <p className="mt-3 mb-0 font-hero text-[28px] font-black uppercase leading-[0.95] tracking-[-0.06em] text-brand-ink">
              {item.value}
            </p>
          </article>
        ))}
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 border-t border-black/15 pt-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="m-0 text-[10px] font-black uppercase tracking-[0.14em] text-brand-forest">
            About Skill-Up
          </p>
          <p className="mt-4 max-w-[680px] text-[15px] leading-[1.85] text-black/72">
            SKILL-UP Ogbor Hill is a post-event digital empowerment initiative
            of Ogbor Youth Tech Fest, organised by DP Hub &amp; Tech by
            Leadpath. Over eight Saturdays, each participant will focus on one
            selected course, receive hands-on instruction, complete practical
            assignments and develop a project that demonstrates their acquired
            competence.
          </p>
          <p className="mt-4 max-w-[680px] text-[15px] leading-[1.85] text-black/72">
            Beyond training, outstanding learners will be considered for
            internship placements, mentorship and other professional
            opportunities through our network of partner organisations.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <SkillUpCtaLink
              className="inline-flex items-center gap-3 bg-brand-ink px-6 py-3 text-[10px] font-extrabold uppercase tracking-[0.03em] text-white transition-colors hover:bg-brand-forest"
              paidLabel={
                <>
                  OPEN MY DASHBOARD <span aria-hidden="true">↗</span>
                </>
              }
              payLaterLabel={
                <>
                  CONTINUE PAYMENT <span aria-hidden="true">↗</span>
                </>
              }
            >
              REGISTER AS A LEARNER <span aria-hidden="true">↗</span>
            </SkillUpCtaLink>
            <Link href="/skill-up" className="inline-flex items-center gap-3 border border-brand-ink px-6 py-3 text-[10px] font-extrabold uppercase tracking-[0.03em] text-brand-ink transition-colors hover:bg-brand-ink hover:text-white">
              LEARN MORE <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        <div className="border border-black bg-[#f7f5ea] p-6 shadow-[6px_6px_0_#000]">
          <p className="m-0 text-[10px] font-black uppercase tracking-[0.14em] text-brand-forest">
            Choose your learning track
          </p>
          <p className="mt-3 mb-4 text-[13px] leading-[1.7] text-black/65">
            Each learner selects one course from the six available training
            tracks.
          </p>
          <ul className="m-0 list-none space-y-0 p-0">
            {tracks.map((track, index) => (
              <li
                key={track}
                className="flex items-center gap-3 border-t border-black/15 py-3 text-[12px] font-bold text-brand-ink"
              >
                <span className="w-6 text-[9px] font-black tracking-[0.08em] text-brand-forest">
                  0{index + 1}
                </span>
                {track}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
