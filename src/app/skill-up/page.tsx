import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import SkillUpCtaLink from "@/components/SkillUpCtaLink";
import Footer from "@/components/landing/Footer";

export const metadata: Metadata = {
  title: "SKILL-UP Ogbor Hill | Ogbor Youth Tech Fest",
  description:
    "SKILL-UP Ogbor Hill is an eight-Saturday digital empowerment programme empowering 1,000 young people with practical digital skills and opportunities.",
};

const tracks = [
  {
    name: "Digital Marketing",
    focus: "Social media, content marketing, advertising and brand growth",
  },
  {
    name: "Graphic Design",
    focus: "Visual communication, branding and creative design",
  },
  {
    name: "AI Video/Image Generation",
    focus: "AI-powered image creation, video production and content generation",
  },
  {
    name: "Web Development",
    focus: "Website development, coding and web technologies",
  },
  {
    name: "Data Analytics",
    focus: "Data organisation, analysis and visualisation",
  },
  {
    name: "Video Editing",
    focus: "Video production, storytelling and professional editing",
  },
];

const structure = [
  "Instructor-led training.",
  "Hands-on exercises and class assignments.",
  "Practical projects.",
  "Mentorship and feedback.",
  "Final project presentation and assessment.",
  "Certificate of completion for eligible learners.",
];

const dates = [
  {
    date: "January 2027",
    title: "Programme commencement",
    detail: "Programme commencement and first training Saturday.",
  },
  {
    date: "January 2027 – February 2027",
    title: "Training period",
    detail: "Eight Saturdays of practical training",
  },
  {
    date: "February 2027",
    title: "Programme closing",
    detail: "Programme closing, final assessment and project presentations.",
  },
];

const participationRequirements = [
  "Be available for the eight Saturday training sessions.",
  "Select only one course during registration.",
  "Have access to a laptop or smartphone, depending on the selected course.",
  "Be willing to participate in practical exercises and assignments.",
  "Complete their training projects and assessments.",
];

const opportunities = [
  "Internship placements with partner organisations.",
  "Practical work experience.",
  "Professional mentorship.",
  "Project collaborations.",
  "Talent referrals and employment opportunities.",
];

export default function SkillUpPage() {
  return (
    <main className="min-h-screen bg-brand-sun text-brand-ink font-hero">
      <Navbar />

      <section className="border-b border-black/15 px-[5%] pb-16 pt-10 sm:pt-14">
        <div className="mx-auto w-full max-w-[1120px]">
          <div className="flex items-center justify-between gap-5 border-b border-brand-ink/18 pb-[15px] text-[9px] font-extrabold uppercase tracking-[0.13em] text-brand-ink/65">
            <span>SKILL-UP OGBOR HILL</span>
            <span>A POST-EVENT INITIATIVE OF OYTF</span>
          </div>
          Ogbor Youth Tech Fest
          <div className="mt-10 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            <div>
              <p className="m-0 text-[10px] font-black uppercase tracking-[0.16em] text-brand-forest">
                8 Saturdays. 6 Digital Skills. 1,000 Opportunities.
              </p>
              <h1 className="mt-5 font-hero text-[clamp(46px,7vw,92px)] font-black uppercase leading-[0.84] tracking-[-0.085em] text-brand-ink">
                SKILL-UP
                <br />
                <span className="text-brand-forest">OGBOR HILL.</span>
              </h1>
              <p className="mt-6 max-w-[700px] text-[17px] leading-[1.8] text-black/72 sm:text-[19px]">
                Empowering 1,000 young people with practical digital skills and
                opportunities.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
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
              </div>
            </div>

            <div className="border border-black bg-white p-6 shadow-[8px_8px_0_#000] sm:p-7">
              <p className="m-0 text-[9px] font-black uppercase tracking-[0.14em] text-black/55">
                Programme snapshot
              </p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {[
                  { label: "Programme start", value: "January 2027" },
                  { label: "Programme ends", value: "February 2027" },
                  { label: "Duration", value: "8 Saturdays" },
                  { label: "Participation fee", value: "₦20,000" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="border-t border-black/15 pt-3"
                  >
                    <p className="m-0 text-[8px] font-black uppercase tracking-[0.12em] text-black/50">
                      {item.label}
                    </p>
                    <p className="mt-2 mb-0 text-[18px] font-extrabold leading-[1.2] tracking-[-0.03em] text-brand-ink">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-[5%] py-[88px] lg:px-[max(5%,calc((100%-1120px)/2))]">
        <div className="mx-auto grid w-full max-w-[1120px] gap-10 lg:grid-cols-[0.95fr_1.05fr]">
          <div>
            <div className="flex items-center justify-between gap-5 border-b border-brand-ink/18 pb-[15px] text-[9px] font-extrabold uppercase tracking-[0.13em] text-brand-ink/65">
              <span>01 / ABOUT</span>
              <span>WHY SKILL-UP</span>
            </div>
            <h2 className="mt-8 font-hero text-[clamp(34px,4.8vw,62px)] font-black uppercase leading-[0.88] tracking-[-0.075em] text-brand-ink">
              PRACTICAL SKILLS.
              <br />
              <span className="text-brand-forest">REAL OPPORTUNITY.</span>
            </h2>
          </div>
          <div className="max-w-[620px] text-[15px] leading-[1.9] text-black/72">
            <p className="mt-0">
              SKILL-UP Ogbor Hill is a post-event digital empowerment initiative
              of Ogbor Youth Tech Fest, organised by DP Hub &amp; Tech by
              Leadpath.
            </p>
            <p>
              The initiative seeks to empower 1,000 young people across Ogbor
              Hill with practical, relevant and marketable digital skills that
              can improve their employability, unlock entrepreneurial
              opportunities and prepare them for the evolving digital economy.
            </p>

            <p>
              Over eight Saturdays, each participant will focus on one selected
              course, receive hands-on instruction, complete practical
              assignments and develop a project that demonstrates their acquired
              competence.
            </p>
            <p className="mb-0">
              Beyond training, outstanding learners will be considered for
              internship placements, mentorship and other professional
              opportunities through our network of partner organisations.
            </p>
          </div>
        </div>
      </section>

      <section
        className="border-y border-black/15 bg-[#f7f5ea] px-[5%] py-[88px]"
        id="tracks"
      >
        <div className="mx-auto w-full max-w-[1120px]">
          <div className="flex items-center justify-between gap-5 border-b border-brand-ink/18 pb-[15px] text-[9px] font-extrabold uppercase tracking-[0.13em] text-brand-ink/65">
            <span>02 / LEARNING TRACKS</span>
            <span>CHOOSE ONE COURSE</span>
          </div>
          <div className="mt-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <h2 className="font-hero text-[clamp(34px,4.8vw,62px)] font-black uppercase leading-[0.88] tracking-[-0.075em] text-brand-ink">
              CHOOSE YOUR
              <br />
              <span className="text-brand-forest">LEARNING TRACK.</span>
            </h2>
            <p className="max-w-[420px] text-[14px] leading-[1.75] text-black/65">
              Each learner is expected to select <strong>one course</strong>{" "}
              from the six available training tracks.
            </p>
          </div>

          <div className="mt-10 overflow-x-auto border border-black bg-white shadow-[8px_8px_0_#000]">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <thead>
                <tr className="bg-brand-ink text-white">
                  <th className="px-5 py-4 text-[9px] font-black uppercase tracking-[0.14em]">
                    Course
                  </th>
                  <th className="px-5 py-4 text-[9px] font-black uppercase tracking-[0.14em]">
                    Training focus
                  </th>
                </tr>
              </thead>
              <tbody>
                {tracks.map((track, index) => (
                  <tr
                    key={track.name}
                    className={index % 2 === 0 ? "bg-white" : "bg-[#fbfaf4]"}
                  >
                    <td className="border-t border-black/10 px-5 py-4 text-[14px] font-extrabold text-brand-ink">
                      {track.name}
                    </td>
                    <td className="border-t border-black/10 px-5 py-4 text-[13px] leading-[1.7] text-black/68">
                      {track.focus}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="px-[5%] py-[88px] lg:px-[max(5%,calc((100%-1120px)/2))]">
        <div className="mx-auto grid w-full max-w-[1120px] gap-10 lg:grid-cols-2">
          <div>
            <div className="flex items-center justify-between gap-5 border-b border-brand-ink/18 pb-[15px] text-[9px] font-extrabold uppercase tracking-[0.13em] text-brand-ink/65">
              <span>03 / STRUCTURE</span>
              <span>HOW IT WORKS</span>
            </div>
            <h2 className="mt-8 font-hero text-[clamp(34px,4.8vw,58px)] font-black uppercase leading-[0.88] tracking-[-0.075em] text-brand-ink">
              EIGHT SATURDAYS
              <br />
              <span className="text-brand-forest">OF PRACTICE.</span>
            </h2>
            <ul className="mt-8 space-y-0 p-0 list-none">
              {structure.map((item) => (
                <li
                  key={item}
                  className="flex gap-4 border-t border-black/15 py-4 text-[14px] leading-[1.7] text-black/72"
                >
                  <span className="mt-0.5 text-brand-forest" aria-hidden="true">
                    ●
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="flex items-center justify-between gap-5 border-b border-brand-ink/18 pb-[15px] text-[9px] font-extrabold uppercase tracking-[0.13em] text-brand-ink/65">
              <span>IMPORTANT DATES</span>
              <span></span>
            </div>
            <div className="mt-8 space-y-4">
              {dates.map((item, index) => (
                <article
                  key={item.title}
                  className="border border-black bg-white p-5 shadow-[6px_6px_0_#000]"
                >
                  <div className="flex items-start gap-4">
                    <span className="font-hero text-[28px] font-black leading-none text-brand-forest">
                      0{index + 1}
                    </span>
                    <div>
                      <p className="m-0 text-[9px] font-black uppercase tracking-[0.14em] text-black/50">
                        {item.date}
                      </p>
                      <h3 className="mt-2 mb-2 text-[18px] font-extrabold tracking-[-0.03em] text-brand-ink">
                        {item.title}
                      </h3>
                      <p className="m-0 text-[13px] leading-[1.7] text-black/68">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="px-[5%] py-[88px] lg:px-[max(5%,calc((100%-1120px)/2))]">
        <div className="mx-auto grid w-full max-w-[1120px] gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <div className="flex items-center justify-between gap-5 border-b border-brand-ink/18 pb-[15px] text-[9px] font-extrabold uppercase tracking-[0.13em] text-brand-ink/65">
              <span>04 / PARTICIPATION</span>
              <span>LEARNER REQUIREMENTS</span>
            </div>
            <h2 className="mt-8 font-hero text-[clamp(34px,4.8vw,58px)] font-black uppercase leading-[0.88] tracking-[-0.075em] text-brand-ink">
              WHO CAN
              <br />
              <span className="text-brand-forest">TAKE PART?</span>
            </h2>
            <div className="mt-8 border border-black bg-white p-6 shadow-[6px_6px_0_#000]">
              <p className="m-0 text-[9px] font-black uppercase tracking-[0.14em] text-black/50">
                Participation fee
              </p>
              <p className="mt-3 mb-2 font-hero text-[42px] font-black leading-none tracking-[-0.05em] text-brand-ink">
                ₦20,000
              </p>
              <p className="m-0 text-[13px] leading-[1.75] text-black/65">
                The fee covers the full eight-week programme, including
                registration, training and learning materials, subject to the
                final programme arrangements.
              </p>
            </div>
          </div>

          <div className="border border-black/15 bg-[#f7f5ea] p-6 sm:p-8">
            <p className="m-0 text-[10px] font-black uppercase tracking-[0.14em] text-brand-forest">
              To participate effectively, learners are expected to:
            </p>
            <ul className="mt-6 list-none space-y-0 p-0">
              {participationRequirements.map((item, index) => (
                <li
                  key={item}
                  className="flex gap-4 border-t border-black/12 py-4 text-[14px] leading-[1.75] text-black/72"
                >
                  <span className="text-[10px] font-black tracking-[0.08em] text-brand-forest">
                    0{index + 1}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="border-y border-black/15 bg-[#f7f5ea] px-[5%] py-[88px]">
        <div className="mx-auto grid w-full max-w-[1120px] gap-10 lg:grid-cols-[1fr_0.9fr]">
          <div>
            <div className="flex items-center justify-between gap-5 border-b border-brand-ink/18 pb-[15px] text-[9px] font-extrabold uppercase tracking-[0.13em] text-brand-ink/65">
              <span>05 / OPPORTUNITIES</span>
              <span>BEYOND THE CLASSROOM</span>
            </div>
            <h2 className="mt-8 font-hero text-[clamp(34px,4.8vw,62px)] font-black uppercase leading-[0.88] tracking-[-0.075em] text-brand-ink">
              LEARN. BUILD.
              <br />
              <span className="text-brand-forest">GET CONNECTED.</span>
            </h2>
            <p className="mt-6 max-w-[560px] text-[15px] leading-[1.85] text-black/72">
              SKILL-UP is designed to create pathways beyond the classroom.
              Outstanding learners who demonstrate competence, commitment,
              creativity and excellent performance will be considered for:
            </p>
            <ul className="mt-6 list-none space-y-0 p-0">
              {opportunities.map((item) => (
                <li
                  key={item}
                  className="border-t border-black/12 py-3 text-[14px] leading-[1.7] text-black/72"
                >
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-[12px] leading-[1.7] text-black/55">
              Internship and job opportunities are subject to availability and
              the selection requirements of participating organisations.
            </p>
          </div>

          <div className="border border-black bg-brand-sun p-7 shadow-[8px_8px_0_#000]">
            <p className="m-0 text-[9px] font-black uppercase tracking-[0.14em] text-black/55">
              06 / Registration
            </p>
            <h3 className="mt-4 font-hero text-[34px] font-black uppercase leading-[0.9] tracking-[-0.06em] text-brand-ink">
              READY TO
              <br />
              SKILL UP?
            </h3>

            <div className="mt-8 space-y-5">
              <div className="border-t border-black/15 pt-5">
                <p className="m-0 text-[16px] font-extrabold text-brand-ink">
                  Register as a learner
                </p>
                <p className="mt-2 mb-4 text-[13px] leading-[1.75] text-black/68">
                  Select one course, provide your details and indicate your
                  preferred training location.
                </p>
                <p className="mb-4 text-[12px] font-black uppercase tracking-[0.08em] text-brand-forest">
                  Participation fee: ₦20,000
                </p>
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
                  LEARNER REGISTRATION <span aria-hidden="true">↗</span>
                </SkillUpCtaLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="px-[5%] py-8">
        <div className="mx-auto flex w-full max-w-[1120px] flex-wrap items-center justify-between gap-4 text-[12px] text-black/65">
          <p className="m-0">
            Questions? Email{" "}
            <a
              className="font-bold underline decoration-black/25 underline-offset-4"
              href="mailto:ogboryouthtechfest@gmail.com"
            >
              ogboryouthtechfest@gmail.com
            </a>
          </p>
          <Link
            className="font-bold underline decoration-black/25 underline-offset-4"
            href="/"
          >
            Back to home
          </Link>
        </div>
      </div>

      <Footer />
    </main>
  );
}
