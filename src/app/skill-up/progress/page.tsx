import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/landing/Footer";
import SkillUpProgressDashboard from "@/components/SkillUpProgressDashboard";

export const metadata: Metadata = {
  title: "My SKILL-UP Progress | Ogbor Youth Tech Fest",
  description:
    "Submit learning notes and progress videos for paid SKILL-UP learners.",
  robots: { index: false, follow: false },
};

export default function SkillUpProgressPage() {
  return (
    <main className="oytf min-h-screen bg-brand-sun! text-brand-ink!">
      <Navbar />

      <section className="px-5 pb-20 pt-10 sm:px-8 sm:pt-14 lg:pb-28">
        <div className="mx-auto w-full max-w-[1120px]">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-black/15 pb-4">
            <div className="oytf-kicker !border-0 !pb-0">
              <span>SKILL-UP OGBOR HILL</span>
              <span>LEARNER PROGRESS</span>
            </div>
            <Link
              href="/skill-up"
              className="font-rounded text-[11px] font-extrabold uppercase tracking-[0.12em] text-brand-forest underline decoration-brand-forest/30 underline-offset-4"
            >
              Back to Skill-Up
            </Link>
          </div>

          <SkillUpProgressDashboard />
        </div>
      </section>

      <Footer />
    </main>
  );
}
