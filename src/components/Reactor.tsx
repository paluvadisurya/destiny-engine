import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";

import type { ActiveOption, Phase, SpinState } from "@/hooks/useDestinyEngine";
import type { SessionView } from "@/lib/random";
import { swatch } from "@/lib/palette";
import { Sound } from "@/lib/sound";
import { cn } from "@/lib/utils";

const CX = 50;
const CY = 50;
const RX = 36;
const RY = 21;
const CORE_R = 15;
const INSET = 6;

interface ReactorProps {
  phase: Phase;
  activeOptions: ActiveOption[];
  view: SessionView;
  winnerIndex: number | null;
  spin: SpinState | null;
  muted: boolean;
  canRoll: boolean;
}

interface NodeGeo {
  opt: ActiveOption;
  i: number;
  nx: number;
  ny: number;
  startX: number;
  startY: number;
  innerX: number;
  innerY: number;
  depth: number;
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

export function Reactor({
  phase,
  activeOptions,
  view,
  winnerIndex,
  spin,
  muted,
  canRoll,
}: ReactorProps) {
  const [spotlight, setSpotlight] = React.useState(0);
  const reduced = usePrefersReducedMotion();
  const mutedRef = React.useRef(muted);
  mutedRef.current = muted;

  const n = activeOptions.length;
  const total = view.total;

  const nodes = React.useMemo<NodeGeo[]>(() => {
    return activeOptions.map((opt, i) => {
      const angle = (i / Math.max(1, n)) * Math.PI * 2 - Math.PI / 2;
      const nx = CX + RX * Math.cos(angle);
      const ny = CY + RY * Math.sin(angle);
      const dx = nx - CX;
      const dy = ny - CY;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;
      return {
        opt,
        i,
        nx,
        ny,
        startX: CX + ux * CORE_R,
        startY: CY + uy * CORE_R,
        innerX: nx - ux * INSET,
        innerY: ny - uy * INSET,
        depth: (ny - (CY - RY)) / (2 * RY),
      };
    });
  }, [activeOptions, n]);

  // Spin on every new roll, decelerating onto the resolved target.
  React.useEffect(() => {
    if (!spin || n === 0) return;
    const { target, duration } = spin;
    const safeTarget = ((target % n) + n) % n;

    if (reduced) {
      setSpotlight(safeTarget);
      Sound.lock(mutedRef.current);
      return;
    }

    const cycles = duration < 1000 ? 2 : 4;
    const totalSteps = cycles * n + safeTarget;
    let raf = 0;
    let last = -1;
    const start = performance.now();

    const loop = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const e = 1 - Math.pow(1 - p, 3);
      const step = Math.min(totalSteps, Math.floor(e * totalSteps));
      const idx = step % n;
      if (idx !== last) {
        last = idx;
        setSpotlight(idx);
        Sound.tick(mutedRef.current, e);
      }
      if (p < 1) {
        raf = requestAnimationFrame(loop);
      } else {
        setSpotlight(safeTarget);
        Sound.lock(mutedRef.current);
      }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spin?.nonce]);

  const highlight =
    phase === "complete" && winnerIndex != null
      ? winnerIndex
      : phase === "rolling"
        ? spotlight
        : phase === "live" && total > 0
          ? view.leaderIndex
          : -1;

  const centerLabel =
    phase === "rolling"
      ? (activeOptions[spotlight]?.label ?? "")
      : phase === "complete" && winnerIndex != null
        ? (activeOptions[winnerIndex]?.label ?? "")
        : phase === "live" && total > 0
          ? (activeOptions[view.leaderIndex]?.label ?? "")
          : canRoll
            ? "READY"
            : "STANDBY";

  const centerSub =
    phase === "rolling"
      ? "consulting entropy"
      : phase === "complete"
        ? "the chosen one"
        : phase === "live" && total > 0
          ? view.isTie
            ? `dead heat · ${total.toLocaleString()} rolls`
            : `leading · ${total.toLocaleString()} rolls`
          : canRoll
            ? "press roll once"
            : `add ${Math.max(0, 2 - n)} more`;

  const accent =
    highlight >= 0 ? swatch(activeOptions[highlight].originalIndex).solid : null;

  const drawOrder = [...nodes].sort((a, b) => a.ny - b.ny);
  const showCounts = total > 0;

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[460px]">
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        <ellipse
          cx={CX}
          cy={CY}
          rx={RX}
          ry={RY}
          fill="none"
          stroke="hsl(260 9% 24%)"
          strokeWidth={0.35}
        />
        <ellipse
          cx={CX}
          cy={CY}
          rx={RX * 0.6}
          ry={RY * 0.6}
          fill="none"
          stroke="hsl(260 9% 20%)"
          strokeWidth={0.25}
          strokeDasharray="1 2"
        />

        {drawOrder.map((node) => {
          const sw = swatch(node.opt.originalIndex);
          const active = node.i === highlight;
          const share = view.stats[node.i]?.share ?? 0;
          const weight = showCounts
            ? 0.45 + share * 2.4 + (active ? 0.8 : 0)
            : active
              ? 1.1
              : 0.4;
          const dotR =
            (showCounts ? 1.5 + share * 5 : 1.7) * (0.8 + node.depth * 0.4) +
            (active ? 0.9 : 0);
          return (
            <g key={node.opt.id}>
              <line
                x1={node.startX}
                y1={node.startY}
                x2={node.innerX}
                y2={node.innerY}
                stroke={active ? sw.solid : "hsl(260 9% 30%)"}
                strokeWidth={weight}
                strokeLinecap="round"
                opacity={active ? 0.95 : 0.55}
                style={{ transition: "all 0.2s ease" }}
              />
              {active && (
                <circle
                  cx={node.innerX}
                  cy={node.innerY}
                  r={dotR + 2.4}
                  fill={sw.solid}
                  opacity={0.18}
                />
              )}
              <circle
                cx={node.innerX}
                cy={node.innerY}
                r={dotR}
                fill={active ? sw.solid : "hsl(260 9% 38%)"}
                style={{ transition: "all 0.2s ease" }}
              />
            </g>
          );
        })}
      </svg>

      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        style={{ width: `${CORE_R * 2}%`, height: `${CORE_R * 2}%` }}
      >
        <div
          className="absolute inset-0 rounded-full opacity-80 blur-[1px] conic-ring"
          style={{
            animation: `spin-slow ${phase === "rolling" ? "1.1s" : "12s"} linear infinite`,
          }}
        />
        <div className="absolute inset-[2px] rounded-full bg-background" />
        {(phase === "rolling" || phase === "complete") && (
          <>
            <span className="absolute inset-0 rounded-full border border-primary/40 animate-pulse-ring" />
            <span
              className="absolute inset-0 rounded-full border border-lavender/30 animate-pulse-ring"
              style={{ animationDelay: "0.9s" }}
            />
          </>
        )}
        <div className="absolute inset-[2px] flex flex-col items-center justify-center rounded-full px-2 text-center">
          <AnimatePresence mode="popLayout">
            <motion.div
              key={centerLabel + phase}
              initial={{ opacity: 0, y: 5, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -5, scale: 0.92 }}
              transition={{ duration: 0.16 }}
              className="max-w-full"
            >
              <div
                className={cn(
                  "max-w-full truncate font-semibold leading-tight tracking-tight",
                  centerLabel === "READY" || centerLabel === "STANDBY"
                    ? "board text-sm"
                    : "text-lg sm:text-xl",
                )}
                style={accent ? { color: accent } : undefined}
                title={centerLabel}
              >
                {centerLabel}
              </div>
            </motion.div>
          </AnimatePresence>
          <div className="label-mono mt-1 text-muted-foreground">{centerSub}</div>
        </div>
      </div>

      {drawOrder.map((node) => {
        const sw = swatch(node.opt.originalIndex);
        const active = node.i === highlight;
        const count = view.counts[node.i] ?? 0;
        const share = view.stats[node.i]?.share ?? 0;
        const scaleBase = 0.86 + node.depth * 0.22;
        return (
          <motion.div
            key={node.opt.id}
            className="absolute"
            style={{
              left: `${node.nx}%`,
              top: `${node.ny}%`,
              zIndex: Math.round(node.ny),
            }}
            initial={false}
            animate={{ scale: active ? scaleBase * 1.08 : scaleBase }}
            transition={{ type: "spring", stiffness: 320, damping: 22 }}
          >
            <div
              className={cn(
                "-translate-x-1/2 -translate-y-1/2 rounded-sm border px-2 py-1 text-center backdrop-blur-sm transition-colors",
                active ? "border-transparent" : "border-border/70 bg-background/70",
              )}
              style={
                active
                  ? {
                      background: sw.gradient,
                      color: "#090909",
                      boxShadow: `0 0 22px -4px ${sw.solid}`,
                    }
                  : { opacity: 0.7 + node.depth * 0.3 }
              }
            >
              <span
                className="block max-w-[96px] truncate text-[11px] font-semibold leading-tight"
                title={node.opt.label}
                style={!active ? { color: sw.solid } : undefined}
              >
                {node.opt.label}
              </span>
              {showCounts && (
                <span className="block text-[10px] font-medium tabular-nums opacity-80">
                  {count.toLocaleString()} · {Math.round(share * 100)}%
                </span>
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
