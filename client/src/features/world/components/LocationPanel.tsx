import { useTranslation } from "@/i18n/translation";
import { motion } from "motion/react";
import { FaArrowRight } from "react-icons/fa6";
import { cn } from "@/utils/cn";
import ButtonLink from "@/components/ui/ButtonLink";
import type { WorldHotspotLocation } from "@/features/world/world-map.config";

type LocationPanelProps = {
  location: WorldHotspotLocation;

  className?: string;
};

export default function LocationPanel({
  location,
  className,
}: LocationPanelProps) {
  const { label: localize, t: tr } = useTranslation();
  const Icon = location.icon;

  return (
    <motion.aside
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={cn(
        "ui-panel flex flex-col gap-6",
        className,
      )}
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white/5">
        <Icon
          size={27}
          style={{
            color: location.color,
          }}
          aria-hidden="true"
        />
      </div>

      <div aria-live="polite">
        <h2 className="font-pixel text-3xl leading-tight text-warm-light">
          {location.name}
        </h2>

        <p className="mt-4 text-sm leading-relaxed text-starlight/65">
          {localize(location.description)}
        </p>
      </div>

      <div className="mt-auto">
        <ButtonLink to={location.path} className="w-full">
          {tr("Enter Location")}
          <FaArrowRight size={13} aria-hidden="true" />
        </ButtonLink>
      </div>
    </motion.aside>
  );
}
