"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useSkillUpCta } from "@/lib/skill-up-cta";

type SkillUpCtaLinkProps = {
  children: ReactNode;
  className?: string;
  paidLabel?: ReactNode;
  payLaterLabel?: ReactNode;
  onClick?: () => void;
};

/**
 * SKILL-UP registration call to action that follows the visitor across the
 * site: register first, continue payment next, then open the dashboard.
 */
export default function SkillUpCtaLink({
  children,
  className,
  paidLabel,
  payLaterLabel,
  onClick,
}: SkillUpCtaLinkProps) {
  const { state, href } = useSkillUpCta();

  let content = children;
  if (state === "paid") {
    content = paidLabel ?? (
      <>
        Open my dashboard <span aria-hidden="true">→</span>
      </>
    );
  } else if (state === "pay-later") {
    content = payLaterLabel ?? (
      <>
        Continue payment <span aria-hidden="true">→</span>
      </>
    );
  }

  return (
    <Link href={href} className={className} onClick={onClick}>
      {content}
    </Link>
  );
}
