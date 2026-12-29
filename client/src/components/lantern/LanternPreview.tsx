import { useTranslation } from "@/i18n/translation";
import { FiFeather } from "react-icons/fi";
import type { EmotionVector } from "@afterhours/matrix";
import { cn } from "@/utils/cn";
import { EmotionalLantern } from "@/components/lantern/EmotionalLantern";

interface LanternPreviewProps {
  emotions: EmotionVector;
  className?: string;
}

export function LanternPreview({ emotions, className }: LanternPreviewProps) {
  const { t: tr } = useTranslation();
  return (
    <section
      className={cn(
        "overflow-hidden rounded-2xl",
        "border border-white/10 bg-[#15182A]",
        className,
      )}
    >
      <header className="p-5">
        <h3 className="font-pixel text-xl text-warm-light">{tr("Your lantern")}</h3>

        <p className="mt-2 text-xs leading-relaxed text-slate-400">
          {tr("A little light carrying the feelings you have shared.")}
        </p>
      </header>

      <div
        className={cn(
          "relative flex min-h-64 items-center",
          "justify-center overflow-hidden",
          "bg-[radial-gradient(ellipse_at_center,#302941,#111426_75%)]",
        )}
      >
        <EmotionalLantern emotions={emotions} size="lg" />
      </div>

      <footer
        className={cn("flex items-start gap-3 border-t", "border-white/10 p-5")}
      >
        <FiFeather className="mt-1 shrink-0 text-lavender" />

        <p className="text-xs leading-relaxed text-slate-300">
          {tr("There is no right or wrong way to feel. Let your lantern reflect whatever is on your mind tonight.")}
        </p>
      </footer>
    </section>
  );
}
