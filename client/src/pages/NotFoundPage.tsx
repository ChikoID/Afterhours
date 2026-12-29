import { useTranslation } from "@/i18n/translation";
import { FiArrowLeft, FiMap, FiMoon } from "react-icons/fi";
import { cn } from "@/utils/cn";
import NightSky from "@/components/common/NightSky";
import ButtonLink from "@/components/ui/ButtonLink";

export default function NotFoundPage() {
  const { t: tr } = useTranslation();
  return (
    <main
      className={cn(
        "relative isolate grid min-h-dvh place-items-center",
        "bg-midnight px-5 py-12",
      )}
    >
      <NightSky />

      <section className="ui-panel w-full max-w-lg text-center">
        <FiMoon
          size={48}
          className="mx-auto text-warm-light"
          aria-hidden
        />

        <p className="mt-6 font-pixel text-7xl text-lavender sm:text-9xl">
          404
        </p>

        <h1 className="page-title mt-4">
          {tr("Lost in the night?")}
        </h1>

        <p className="mt-4 text-sm leading-relaxed text-starlight/70">
          {tr("The place you're looking for isn't here. Let's find our way back.")}
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink to="/">
            <FiArrowLeft aria-hidden />
            {tr("Return Home")}
          </ButtonLink>

          <ButtonLink to="/world" variant="secondary">
            <FiMap aria-hidden />
            {tr("Explore World")}
          </ButtonLink>
        </div>
      </section>
    </main>
  );
}
