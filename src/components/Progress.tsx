import { motion } from "framer-motion";
import { Infinity01Icon } from "@hugeicons/core-free-icons";

import { CountUp } from "./CountUp";
import { Icon } from "./Icon";

interface ProgressProps {
  total: number;
  limit: number | null;
  progress: number | null;
  remaining: number | null;
}

export function Progress({ total, limit, progress, remaining }: ProgressProps) {
  const pct = progress != null ? Math.round(progress * 100) : null;

  return (
    <div className="glass rounded-card p-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="label-mono text-muted-foreground">rolls cast</div>
          <div className="mt-1 text-4xl font-bold tabular-nums tracking-tight">
            <CountUp value={total} duration={0.5} />
          </div>
        </div>
        <div className="text-right">
          {limit == null ? (
            <span className="label-mono inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-secondary/40 px-3 py-1.5 text-muted-foreground">
              <Icon icon={Infinity01Icon} size={14} className="text-primary" />
              no limit
            </span>
          ) : (
            <div>
              <div className="text-sm font-semibold tabular-nums">
                {total.toLocaleString()}
                <span className="text-muted-foreground"> / {limit.toLocaleString()}</span>
              </div>
              <div className="label-mono text-muted-foreground">
                {(remaining ?? 0).toLocaleString()} to go
              </div>
            </div>
          )}
        </div>
      </div>

      {limit != null && (
        <div className="mt-4">
          <div className="h-2 w-full overflow-hidden rounded-full bg-secondary/70">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-plum via-iris to-lavender"
              animate={{ width: `${pct ?? 0}%` }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
          <div className="label-mono mt-2 text-right text-muted-foreground">
            {pct}% complete
          </div>
        </div>
      )}
    </div>
  );
}
