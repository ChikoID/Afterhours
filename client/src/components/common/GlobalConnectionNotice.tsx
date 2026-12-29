import { useTranslation } from "@/i18n/translation";
import { FiWifiOff, FiRefreshCw } from "react-icons/fi";
import { cn } from "@/utils/cn";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { socket } from "@/services/socket";
import type { SocketStatus } from "@/types/socket";

interface GlobalConnectionNoticeProps {
  status: SocketStatus;
  className?: string;
}

export default function GlobalConnectionNotice({
  status,
  className,
}: GlobalConnectionNoticeProps) {
  const { t: tr } = useTranslation();
  const online = useNetworkStatus();

  if (online && (status === "connected" || status === "connecting")) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "mb-5 flex flex-wrap items-center gap-3 rounded-xl",
        "border border-warm-light/20 bg-warm-light/5",
        "p-4 text-warm-light",
        className,
      )}
    >
      <FiWifiOff size={20} className="shrink-0" aria-hidden />

      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">
          {online
            ? tr("Realtime connection interrupted")
            : tr("You are currently offline")}
        </p>

        <p className="mt-1 text-xs text-starlight/60">
          {online
            ? tr("Some live updates may be delayed.")
            : tr("Reconnect to the internet before submitting changes.")}
        </p>
      </div>

      {online && !socket.active && (
        <button
          type="button"
          onClick={() => socket.connect()}
          className={cn(
            "inline-flex items-center gap-2 rounded-lg",
            "border border-warm-light/20 px-3 py-2 text-xs",
            "hover:bg-warm-light/10",
          )}
        >
          <FiRefreshCw aria-hidden />
          {tr("Reconnect")}
        </button>
      )}
    </div>
  );
}
