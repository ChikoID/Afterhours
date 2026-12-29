import { useTranslation } from "@/i18n/translation";
import { cn } from "@/utils/cn";
import type { SocketStatus } from "@/types/socket";

type ConnectionStatusProps = {
  status: SocketStatus;
  className?: string;
};

const variants = {
  connecting: {
    label: "Connecting",
    wrapper: "bg-warm-light/10 text-warm-light",
    dot: "bg-warm-light motion-safe:animate-pulse",
  },

  connected: {
    label: "Connected",
    wrapper: "bg-sage/10 text-sage",
    dot: "bg-sage",
  },

  disconnected: {
    label: "Disconnected",
    wrapper: "bg-starlight/5 text-starlight/50",
    dot: "bg-starlight/40",
  },

  error: {
    label: "Connection Error",
    wrapper: "bg-dusty-rose/10 text-dusty-rose",
    dot: "bg-dusty-rose",
  },
};

export default function ConnectionStatus({
  status,
  className,
}: ConnectionStatusProps) {
  const { label: localize } = useTranslation();
  const variant = variants[status];

  return (
    <div
      role="status"
      className={cn(
        "inline-flex items-center gap-2",
        "rounded-full px-3 py-1.5",
        "text-xs font-semibold",
        variant.wrapper,
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn("h-2 w-2 shrink-0 rounded-full", variant.dot)}
      />

      {localize(variant.label)}
    </div>
  );
}
