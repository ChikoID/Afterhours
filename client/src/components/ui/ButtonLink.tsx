import type { ReactNode } from "react";
import { Link } from "react-router";

import { cn } from "@/utils/cn";

type ButtonLinkProps = {
  to: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
  className?: string;
};

const variants = {
  primary: "ui-button-primary",
  secondary: "ui-button-secondary",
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
      className={cn("ui-button px-6 py-3", variants[variant], className)}
    >
      {children}
    </Link>
  );
}
