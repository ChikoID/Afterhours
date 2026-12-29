import { useTranslation } from "@/i18n/translation";
import { FiWifi, FiWifiOff } from "react-icons/fi";
import { cn } from "@/utils/cn";

interface RealtimeStatusProps {
  connected: boolean;
  className?: string;
}

export default function RealtimeStatus({
  connected,
  className,
}: RealtimeStatusProps) {
  const { t: tr } = useTranslation();
  const Icon = connected ? FiWifi : FiWifiOff;

  return (
    <div
      role="status"
      className={cn(
        "inline-flex items-center gap-2",
        "rounded-full border px-3 py-1.5",
        "text-xs font-medium",
        connected
          ? "border-emerald-300/20 bg-emerald-400/10 text-emerald-200"
          : "border-amber-300/20 bg-amber-400/10 text-amber-200",
        className,
      )}
    >
      <span className="relative flex h-2 w-2">
        {connected && (
          <span
            className={cn(
              "absolute inline-flex h-full w-full",
              "animate-ping rounded-full",
              "bg-emerald-300 opacity-75",
              "motion-reduce:animate-none",
            )}
          />
        )}

        <span
          className={cn(
            "relative h-2 w-2 rounded-full",
            connected ? "bg-emerald-300" : "bg-amber-300",
          )}
        />
      </span>

      <Icon aria-hidden="true" />

      {connected ? tr("Live connection") : tr("Periodic updates")}
    </div>
  );
}
