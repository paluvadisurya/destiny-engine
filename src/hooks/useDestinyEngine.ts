import * as React from "react";

import {
  type Accumulator,
  type SessionView,
  breakTie,
  createAccumulator,
  rollInto,
  viewOf,
} from "@/lib/random";
import { clamp } from "@/lib/utils";

export type Phase = "idle" | "rolling" | "live" | "complete";
export type RollKind = "once" | "batch";

export interface OptionItem {
  id: string;
  label: string;
}

export interface ActiveOption {
  id: string;
  label: string;
  originalIndex: number;
}

export interface HistoryEntry {
  id: string;
  at: number;
  winnerLabel: string;
  optionLabels: string[];
  total: number;
}

export interface SpinState {
  nonce: number;
  target: number;
  duration: number;
}

export const MIN_OPTIONS = 2;
export const MAX_OPTIONS = 12;
export const MAX_LIMIT = 1_000_000;
export const MAX_BATCH = 100_000;
export const ONCE_MS = 620;
export const BATCH_MS = 1700;
export const BATCH_PRESETS = [10, 50, 100, 500, 1000];
export const LIMIT_PRESETS = [50, 100, 500, 1000];

// Namespaced by schema version so a future shape change never loads
// incompatible legacy data from a returning visitor's browser.
const LS = {
  options: "destiny.v2.options",
  batch: "destiny.v2.batch",
  limit: "destiny.v2.limit",
  muted: "destiny.v2.muted",
  session: "destiny.v2.session",
  history: "destiny.v2.history",
} as const;

let idSeq = 0;
const newId = () => `opt-${Date.now().toString(36)}-${(idSeq++).toString(36)}`;

function makeOption(label = ""): OptionItem {
  return { id: newId(), label };
}

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function activeFrom(options: OptionItem[]): ActiveOption[] {
  return options
    .map((o, originalIndex) => ({
      id: o.id,
      label: o.label.trim(),
      originalIndex,
    }))
    .filter((o) => o.label.length > 0);
}

function sigOf(active: ActiveOption[]): string {
  return JSON.stringify(active.map((o) => o.label));
}

interface PersistSession {
  sig: string;
  acc: Accumulator;
  finalWinner: number | null;
}

const DEFAULT_OPTIONS: OptionItem[] = [makeOption(""), makeOption("")];

export function useDestinyEngine() {
  const [options, setOptions] = React.useState<OptionItem[]>(() =>
    load<OptionItem[]>(LS.options, DEFAULT_OPTIONS).map((o) => ({
      id: o.id ?? newId(),
      label: o.label ?? "",
    })),
  );
  const [batchSize, setBatchSizeRaw] = React.useState<number>(() =>
    load<number>(LS.batch, 100),
  );
  const [limit, setLimitState] = React.useState<number | null>(() =>
    load<number | null>(LS.limit, null),
  );
  const [muted, setMuted] = React.useState<boolean>(() =>
    load<boolean>(LS.muted, false),
  );
  const [history, setHistory] = React.useState<HistoryEntry[]>(() =>
    load<HistoryEntry[]>(LS.history, []),
  );

  const activeOptions = React.useMemo(() => activeFrom(options), [options]);
  const signature = React.useMemo(() => sigOf(activeOptions), [activeOptions]);

  // Restore the running tally only if it belongs to the current contenders.
  const [accum, setAccum] = React.useState<Accumulator>(() => {
    const saved = load<PersistSession | null>(LS.session, null);
    if (
      saved &&
      saved.sig === signature &&
      saved.acc?.counts?.length === activeOptions.length
    ) {
      return saved.acc;
    }
    return createAccumulator(activeOptions.length);
  });
  const [finalWinner, setFinalWinner] = React.useState<number | null>(() => {
    const saved = load<PersistSession | null>(LS.session, null);
    return saved && saved.sig === signature ? (saved.finalWinner ?? null) : null;
  });
  const [phase, setPhase] = React.useState<Phase>(() => {
    if (finalWinner != null) return "complete";
    return accum.total > 0 ? "live" : "idle";
  });
  const [rollingKind, setRollingKind] = React.useState<RollKind | null>(null);
  const [spin, setSpin] = React.useState<SpinState | null>(null);

  const accumRef = React.useRef(accum);
  accumRef.current = accum;
  const limitRef = React.useRef(limit);
  limitRef.current = limit;
  const sigRef = React.useRef(signature);
  const timer = React.useRef<number | null>(null);

  // Persist the durable bits.
  React.useEffect(() => {
    localStorage.setItem(LS.options, JSON.stringify(options));
  }, [options]);
  React.useEffect(() => {
    localStorage.setItem(LS.batch, JSON.stringify(batchSize));
  }, [batchSize]);
  React.useEffect(() => {
    localStorage.setItem(LS.limit, JSON.stringify(limit));
  }, [limit]);
  React.useEffect(() => {
    localStorage.setItem(LS.muted, JSON.stringify(muted));
  }, [muted]);
  React.useEffect(() => {
    localStorage.setItem(LS.history, JSON.stringify(history));
  }, [history]);
  React.useEffect(() => {
    const payload: PersistSession = { sig: signature, acc: accum, finalWinner };
    localStorage.setItem(LS.session, JSON.stringify(payload));
  }, [signature, accum, finalWinner]);

  React.useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  // When the contenders change, the running tally no longer applies.
  React.useEffect(() => {
    if (sigRef.current === signature) return;
    sigRef.current = signature;
    if (timer.current) window.clearTimeout(timer.current);
    setAccum(createAccumulator(activeOptions.length));
    setFinalWinner(null);
    setRollingKind(null);
    setSpin(null);
    setPhase("idle");
  }, [signature, activeOptions.length]);

  const view = React.useMemo<SessionView>(
    () => viewOf(accum, activeOptions.length),
    [accum, activeOptions.length],
  );

  const atLimit = limit != null && accum.total >= limit;
  const canRoll = activeOptions.length >= MIN_OPTIONS && !atLimit;

  // ---- option editing ----------------------------------------------------
  const addOption = React.useCallback(() => {
    setOptions((prev) =>
      prev.length >= MAX_OPTIONS ? prev : [...prev, makeOption()],
    );
  }, []);

  const removeOption = React.useCallback((id: string) => {
    setOptions((prev) =>
      prev.length <= MIN_OPTIONS ? prev : prev.filter((o) => o.id !== id),
    );
  }, []);

  const updateOption = React.useCallback((id: string, label: string) => {
    setOptions((prev) => prev.map((o) => (o.id === id ? { ...o, label } : o)));
  }, []);

  const loadPreset = React.useCallback((labels: string[]) => {
    setOptions(labels.map((l) => makeOption(l)));
  }, []);

  const clearAll = React.useCallback(() => {
    setOptions([makeOption(""), makeOption("")]);
  }, []);

  const setBatchSize = React.useCallback((n: number) => {
    setBatchSizeRaw(clamp(Math.round(n) || 1, 1, MAX_BATCH));
  }, []);

  // ---- the roll lifecycle ------------------------------------------------
  const finalize = React.useCallback(
    (acc: Accumulator) => {
      const n = activeOptions.length;
      const v = viewOf(acc, n);
      const winner = v.isTie ? breakTie(v.tiedIndices) : v.leaderIndex;
      setFinalWinner(winner);
      setPhase("complete");
      const label = activeOptions[winner]?.label ?? "";
      setHistory((prev) =>
        [
          {
            id: newId(),
            at: Date.now(),
            winnerLabel: label,
            optionLabels: activeOptions.map((o) => o.label),
            total: acc.total,
          },
          ...prev,
        ].slice(0, 8),
      );
    },
    [activeOptions],
  );

  const applyRoll = React.useCallback(
    (k: number, kind: RollKind) => {
      const n = activeOptions.length;
      if (n < MIN_OPTIONS) return;
      const lim = limitRef.current;
      const current = accumRef.current;
      if (lim != null && current.total >= lim) return;

      let allowed = Math.max(1, Math.round(k));
      if (lim != null) allowed = Math.min(allowed, lim - current.total);
      if (allowed <= 0) return;

      const { next, batch } = rollInto(current, n, allowed);
      accumRef.current = next;
      setAccum(next);
      setRollingKind(kind);

      const reached = lim != null && next.total >= lim;
      const target =
        kind === "once" ? batch[batch.length - 1].index : next.leader;
      const duration = kind === "once" ? ONCE_MS : BATCH_MS;
      setSpin({ nonce: performance.now(), target, duration });
      setPhase("rolling");

      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        setRollingKind(null);
        if (reached) finalize(next);
        else setPhase("live");
      }, duration);
    },
    [activeOptions, finalize],
  );

  const rollOnce = React.useCallback(() => applyRoll(1, "once"), [applyRoll]);
  const rollBatch = React.useCallback(
    () => applyRoll(batchSize, "batch"),
    [applyRoll, batchSize],
  );

  const lockIn = React.useCallback(() => {
    if (accumRef.current.total > 0) finalize(accumRef.current);
  }, [finalize]);

  const resetRolls = React.useCallback(() => {
    if (timer.current) window.clearTimeout(timer.current);
    const fresh = createAccumulator(activeOptions.length);
    accumRef.current = fresh;
    setAccum(fresh);
    setFinalWinner(null);
    setRollingKind(null);
    setSpin(null);
    setPhase("idle");
  }, [activeOptions.length]);

  const keepRolling = React.useCallback(() => {
    setLimitState(null);
    limitRef.current = null;
    setFinalWinner(null);
    setPhase(accumRef.current.total > 0 ? "live" : "idle");
  }, []);

  const setLimit = React.useCallback(
    (n: number | null) => {
      const v = n == null ? null : clamp(Math.round(n) || 1, 1, MAX_LIMIT);
      setLimitState(v);
      limitRef.current = v;
      const total = accumRef.current.total;
      if (v != null && total > 0 && total >= v) {
        finalize(accumRef.current);
      } else {
        setFinalWinner((prev) => {
          if (prev != null) {
            setPhase(total > 0 ? "live" : "idle");
            return null;
          }
          return prev;
        });
      }
    },
    [finalize],
  );

  const clearHistory = React.useCallback(() => setHistory([]), []);

  const progress =
    limit != null && limit > 0 ? Math.min(1, accum.total / limit) : null;
  const remaining = limit != null ? Math.max(0, limit - accum.total) : null;

  return {
    // state
    options,
    activeOptions,
    view,
    accum,
    batchSize,
    limit,
    muted,
    phase,
    rollingKind,
    spin,
    finalWinner,
    history,
    canRoll,
    atLimit,
    progress,
    remaining,
    // option editing
    addOption,
    removeOption,
    updateOption,
    loadPreset,
    clearAll,
    // rolling
    rollOnce,
    rollBatch,
    lockIn,
    resetRolls,
    keepRolling,
    setBatchSize,
    setLimit,
    setMuted,
    clearHistory,
  };
}

export type DestinyEngine = ReturnType<typeof useDestinyEngine>;
