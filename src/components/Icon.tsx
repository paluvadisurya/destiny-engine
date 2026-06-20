import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";

interface IconProps {
  icon: IconSvgElement;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

/**
 * Thin wrapper over HugeiconsIcon so every glyph shares the same 1.5px stroke
 * and inherits color from `currentColor`. Size in px.
 */
export function Icon({ icon, size = 18, strokeWidth = 1.5, className }: IconProps) {
  return (
    <HugeiconsIcon
      icon={icon}
      size={size}
      strokeWidth={strokeWidth}
      className={className}
    />
  );
}
