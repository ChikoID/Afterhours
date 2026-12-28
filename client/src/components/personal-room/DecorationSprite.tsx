import { memo } from "react";
import { FiPackage } from "react-icons/fi";

import { cn } from "@/utils/cn";
import { DECORATION_ATLAS, getDecorationPosition } from "@/config/personalRoomAssets";

interface DecorationSpriteProps {
  slug: string;
  className?: string;
}

function DecorationSpriteComponent({ slug, className }: DecorationSpriteProps) {
  const position = getDecorationPosition(slug);
  if (!position) {
    return <span aria-hidden="true" className={cn("grid aspect-square place-items-center text-lavender", className)}><FiPackage className="h-1/2 w-1/2" /></span>;
  }
  return (
    <span
      aria-hidden="true"
      className={cn("block aspect-square shrink-0 bg-no-repeat", className)}
      style={{
        backgroundImage: "url('" + DECORATION_ATLAS + "')",
        backgroundSize: "300% 200%",
        backgroundPosition: position,
      }}
    />
  );
}

export const DecorationSprite = memo(DecorationSpriteComponent);
