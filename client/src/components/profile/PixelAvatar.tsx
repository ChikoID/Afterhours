import { useTranslation } from "@/i18n/translation";
import { cn } from "@/utils/cn";
import { getAvatar } from "@/constants/avatars";

interface PixelAvatarProps {
  avatarId: string | null;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const sizeVariants = {
  sm: "size-8",
  md: "size-12",
  lg: "size-20",
  xl: "size-32",
};

export function PixelAvatar({
  avatarId,
  size = "md",
  className,
}: PixelAvatarProps) {
  const { t: tr } = useTranslation();
  const avatar = getAvatar(avatarId);

  return (
    <div
      role="img"
      aria-label={tr("{name} avatar", { name: avatar.name })}
      className={cn(
        "grid shrink-0 grid-cols-8 grid-rows-8",
        "overflow-hidden rounded-xl",
        sizeVariants[size],
        className,
      )}
    >
      {avatar.pixels.flatMap((row, rowIndex) =>
        row.split("").map((pixel, colIndex) => (
          <div
            key={`${rowIndex}-${colIndex}`}
            style={{
              backgroundColor: avatar.colors[Number(pixel)],
            }}
          />
        )),
      )}
    </div>
  );
}
