"use client";

import { useLearnerSession } from "@/lib/learner-session";
import { useSkillUpPayLater } from "@/lib/skill-up-pay-later";

/**
 * Derives the right SKILL-UP call to action for the current browser:
 * paid learners go to their dashboard, learners who chose to pay later go to
 * the payment page, and everyone else is invited to register.
 */

export type SkillUpCtaState = "paid" | "pay-later" | "register";

export type SkillUpCta = {
  ready: boolean;
  state: SkillUpCtaState;
  href: string;
};

export function useSkillUpCta(): SkillUpCta {
  const { ready: learnerReady, session } = useLearnerSession();
  const { ready: payLaterReady, pending } = useSkillUpPayLater();

  const ready = learnerReady && payLaterReady;

  if (session) {
    return { ready, state: "paid", href: "/skill-up/progress" };
  }

  if (pending) {
    return { ready, state: "pay-later", href: "/skill-up/payment" };
  }

  return { ready, state: "register", href: "/skill-up/register" };
}
