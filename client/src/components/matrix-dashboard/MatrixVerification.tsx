import { useTranslation } from "@/i18n/translation";
import { useState } from "react";
import { FiCheckCircle, FiRefreshCw, FiAlertCircle } from "react-icons/fi";
import { cn } from "@/utils/cn";

interface MatrixVerificationProps {
  inputKey: string;
  verify: () => Promise<boolean>;
}

export default function MatrixVerification({
  inputKey,
  verify,
}: MatrixVerificationProps) {
  const { t: tr, label: localize } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    key: string;
    success: boolean;
    message: string;
  } | null>(null);
  const current = result?.key === inputKey ? result : null;

  async function handleVerify() {
    setLoading(true);
    setResult(null);

    try {
      const matches = await verify();

      setResult({
        key: inputKey,
        success: matches,
        message: matches
          ? "Frontend and backend calculations match."
          : "Calculation results do not match.",
      });
    } catch {
      setResult({
        key: inputKey,
        success: false,
        message: "Unable to verify with the server.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-midnight/60 p-4">
      <button
        type="button"
        onClick={handleVerify}
        disabled={loading}
        className={cn(
          "inline-flex items-center gap-2 rounded-lg px-4 py-2",
          "border border-lavender/20 bg-lavender/10 text-sm text-lavender",
          "hover:bg-lavender/20 disabled:opacity-50",
        )}
      >
        <FiRefreshCw
          className={cn(loading && "animate-spin motion-reduce:animate-none")}
        />
        {loading ? tr("Verifying...") : tr("Verify with Server")}
      </button>

      <div aria-live="polite">
        {current && (
          <p
            className={cn(
              "flex items-center gap-2 text-xs",
              current.success ? "text-sage" : "text-dusty-rose",
            )}
          >
            {current.success ? <FiCheckCircle /> : <FiAlertCircle />}
            {localize(current.message)}
          </p>
        )}
      </div>
    </div>
  );
}
