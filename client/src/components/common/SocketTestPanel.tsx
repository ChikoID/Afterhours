import { feedbackKey } from "@/i18n/errors";
import { useTranslation } from "@/i18n/translation";
import { useState } from "react";
import { FaWifi, FaBolt } from "react-icons/fa6";
import { useSocket } from "@/hooks/useSocket";
import { cn } from "@/utils/cn";
import type { PingResponse, SocketStatus } from "@/types/socket";
import ConnectionStatus from "@/components/ui/ConnectionStatus";

type SocketTestPanelProps = {
  className?: string;
};

const statusVariants: Record<SocketStatus, string> = {
  connecting: "border-warm-light/30",
  connected: "border-sage/30",
  disconnected: "border-dusty-rose/30",
  error: "border-dusty-rose/30",
};

export default function SocketTestPanel({ className }: SocketTestPanelProps) {
  const { language, t: tr, label: localize } = useTranslation();
  const { status, isConnected, serverMessage, error, pingServer } = useSocket();
  const [response, setResponse] = useState<PingResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [pingError, setPingError] = useState<string | null>(null);

  async function handlePing() {
    setLoading(true);
    setPingError(null);
    setResponse(null);

    try {
      const result = await pingServer();
      setResponse(result);
    } catch (err) {
      setPingError(err instanceof Error ? feedbackKey(err) : "Gagal mengirim ping.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      className={cn(
        "rounded-2xl border bg-panel/80 p-5",
        statusVariants[status],
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-pixel text-xl text-starlight">
          <FaWifi size={16} />
          {tr("Realtime Connection")}
        </h2>

        <ConnectionStatus status={status} />
      </div>

      {serverMessage && (
        <p className="mt-3 text-sm text-sage">{localize(serverMessage)}</p>
      )}

      {error && <p className="mt-3 text-sm text-dusty-rose">{localize(error)}</p>}

      <button
        type="button"
        onClick={handlePing}
        disabled={!isConnected || loading}
        className={cn(
          "mt-4 inline-flex items-center gap-2",
          "rounded-xl px-4 py-2 text-sm font-semibold",
          "transition-colors",
          "bg-lavender text-midnight hover:bg-warm-light",
          "disabled:cursor-not-allowed disabled:opacity-40",
        )}
      >
        <FaBolt size={12} />

        {loading ? tr("Sending...") : tr("Test Realtime")}
      </button>

      {response && (
        <div role="status" className="mt-4 rounded-xl bg-midnight p-4">
          <p className="text-sm text-sage">
            {tr("Balasan terakhir:")} {localize(response.message)}
          </p>

          <p className="mt-2 text-xs text-starlight/50">
            {new Date(response.serverTime).toLocaleTimeString(language)}
          </p>
        </div>
      )}

      {pingError && (
        <p role="alert" className="mt-3 text-sm text-dusty-rose">
          {localize(pingError)}
        </p>
      )}
    </section>
  );
}
