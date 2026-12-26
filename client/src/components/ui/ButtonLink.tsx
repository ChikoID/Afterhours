import type { ReactNode } from "react";
import { Link } from "react-router";

import { cn } from "../../utils/cn";

type ButtonLinkProps = {
  to: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
  className?: string;
};

export default function ButtonLink({
  to,
  children,
  variant = "primary",
  className,
}: ButtonLinkProps) {
  return (
    <Link
      to={to}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 font-semibold transition-colors",
        variant === "primary"
          ? "bg-warm-light text-midnight hover:bg-dusty-rose"
          : "border border-lavender/40 text-lavender hover:bg-lavender/10",
        className,
      )}
    >
      {children}
    </Link>
  );
}
