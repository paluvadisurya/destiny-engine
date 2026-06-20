import { motion } from "framer-motion";
import { FlashIcon, SecurityCheckIcon } from "@hugeicons/core-free-icons";

import type { ActiveOption } from "@/hooks/useDestinyEngine";
import type { SessionView } from "@/lib/random";
import { swatch } from "@/lib/palette";
import { formatNumber } from "@/lib/utils";
import { Icon } from "./Icon";

interface WinnerBannerProps {
  activeOptions: ActiveOption[];
  view: SessionView;
  winnerIndex: number;
  tieBroken: boolean;
}

export function WinnerBanner({
  activeOptions,
  view,
  winnerIndex,
  tieBroken,
}: WinnerBannerProps) {
  const winner = activeOptions[winnerIndex];
  const sw = swatch(winner?.originalIndex ?? 0);
  const stat = view.stats[winnerIndex];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 220, damping: 22 }}
      className="glass-strong relative overflow-hidden rounded-card p-6 text-center sm:p-9"
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(circle at 50% -10%, ${sw.soft}, transparent 62%)`,
        }}
      />
      <div className="relative">
        <div className="label-mono mb-4 inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/40 px-3 py-1 text-muted-foreground">
          <Icon icon={SecurityCheckIcon} size={13} className="text-primary" />
          destiny has chosen
        </div>

        <motion.h2
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
          className="serif break-words text-5xl leading-[1.02] sm:text-7xl"
          style={{
            backgroundImage: sw.gradient,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
          }}
          title={winner?.label}
        >
          {winner?.label ?? ""}
        </motion.h2>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.28 }}
          className="mx-auto mt-4 max-w-md text-sm text-muted-foreground"
        >
          Claimed{" "}
          <span className="font-semibold text-foreground">
            {formatNumber(stat?.count ?? 0)}
          </span>{" "}
          of{" "}
          <span className="font-semibold text-foreground">
            {formatNumber(view.total)}
          </span>{" "}
          rolls, holding{" "}
          <span className="font-semibold text-foreground">
            {((stat?.share ?? 0) * 100).toFixed(1)}%
          </span>{" "}
          of destiny.
        </motion.p>

        {tieBroken && (
          <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
            <Icon icon={FlashIcon} size={13} />
            A dead heat. Destiny cast one final draw to break the tie.
          </p>
        )}
      </div>
    </motion.div>
  );
}
