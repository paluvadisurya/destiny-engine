/**
 * random.ts. The entropy core.
 *
 * Every decision is produced from the platform CSPRNG via
 * `crypto.getRandomValues`. There is no seed, no PRNG state we control, and no
 * `Math.random`. To guarantee a perfectly unbiased choice across N options we
 * use rejection sampling: we discard the rare draws that fall in the ragged
 * tail of the 32-bit range so every option maps to exactly the same number of
 * underlying integers.
 *
 * Rolls accumulate. An Accumulator holds the running tally for an open ended
 * session, so the same machinery powers a single manual roll, a bulk batch of
 * thousands, and everything in between.
 */

const MAX_UINT32 = 0x1_0000_0000; // 2^32

export interface Draw {
  /** Chosen bucket in [0, n). */
  index: number;
  /** The raw draw normalised to [0, 1), the "entropy reading". */
  value: number;
  /** The raw 32-bit integer that was drawn. */
  raw: number;
}

/** One unbiased draw across `n` buckets via rejection sampling. */
export function drawIndex(n: number): Draw {
  const buf = new Uint32Array(1);

  if (n <= 1) {
    crypto.getRandomValues(buf);
    return { index: 0, value: buf[0] / MAX_UINT32, raw: buf[0] };
  }

  const limit = MAX_UINT32 - (MAX_UINT32 % n);
  let x = 0;
  do {
    crypto.getRandomValues(buf);
    x = buf[0];
  } while (x >= limit);

  return { index: x % n, value: x / MAX_UINT32, raw: x };
}

export interface RollSample {
  /** 1-based roll number within the session. */
  roll: number;
  /** Winning option index for this roll. */
  index: number;
  /** Entropy reading in [0, 1). */
  value: number;
}

export interface OptionStat {
  count: number;
  /** Fraction of all rolls won, 0..1. */
  share: number;
  /** share minus the ideal uniform share. */
  deviation: number;
  /** Longest run of consecutive wins. */
  longestStreak: number;
}

/** The persistent running tally for an open ended session. */
export interface Accumulator {
  counts: number[];
  total: number;
  longest: number[];
  /** Index that the current streak belongs to. */
  curIdx: number;
  curLen: number;
  /** Running leader, -1 when no rolls yet. */
  leader: number;
  leadChanges: number;
  valueSum: number;
  /** Tail window of individual rolls for the live feed. */
  recent: RollSample[];
}

const FEED_CAP = 120;

export function createAccumulator(n: number): Accumulator {
  return {
    counts: new Array<number>(Math.max(0, n)).fill(0),
    total: 0,
    longest: new Array<number>(Math.max(0, n)).fill(0),
    curIdx: -1,
    curLen: 0,
    leader: -1,
    leadChanges: 0,
    valueSum: 0,
    recent: [],
  };
}

/**
 * Perform `k` draws across `n` options and fold them into a fresh copy of the
 * accumulator. Returns the next accumulator and the batch that was just drawn.
 */
export function rollInto(
  prev: Accumulator,
  n: number,
  k: number,
): { next: Accumulator; batch: RollSample[] } {
  const counts = prev.counts.slice();
  const longest = prev.longest.slice();
  const recent = prev.recent.slice();
  let total = prev.total;
  let curIdx = prev.curIdx;
  let curLen = prev.curLen;
  let leader = prev.leader;
  let leadChanges = prev.leadChanges;
  let valueSum = prev.valueSum;
  const batch: RollSample[] = [];

  for (let j = 0; j < k; j++) {
    const { index, value } = drawIndex(n);
    total += 1;
    counts[index] += 1;
    valueSum += value;

    if (index === curIdx) {
      curLen += 1;
    } else {
      curIdx = index;
      curLen = 1;
    }
    if (curLen > longest[index]) longest[index] = curLen;

    if (leader === -1 || counts[index] > counts[leader]) {
      if (leader !== -1 && index !== leader) leadChanges += 1;
      leader = index;
    }

    const sample: RollSample = { roll: total, index, value };
    batch.push(sample);
    recent.push(sample);
  }

  while (recent.length > FEED_CAP) recent.shift();

  return {
    next: {
      counts,
      total,
      longest,
      curIdx,
      curLen,
      leader,
      leadChanges,
      valueSum,
      recent,
    },
    batch,
  };
}

/** A read-friendly snapshot derived from an accumulator. */
export interface SessionView {
  total: number;
  optionCount: number;
  counts: number[];
  stats: OptionStat[];
  /** Highest-count option (first one, ties not broken). */
  leaderIndex: number;
  isTie: boolean;
  tiedIndices: number[];
  fairness: number;
  meanValue: number;
  leadChanges: number;
  recentSamples: RollSample[];
}

export function viewOf(acc: Accumulator, n: number): SessionView {
  const total = acc.total;
  const expected = n > 0 ? 1 / n : 0;
  const stats: OptionStat[] = acc.counts.map((count, i) => {
    const share = total > 0 ? count / total : 0;
    return {
      count,
      share,
      deviation: share - expected,
      longestStreak: acc.longest[i] ?? 0,
    };
  });

  const maxCount = acc.counts.length ? Math.max(...acc.counts) : 0;
  const tiedIndices =
    maxCount > 0
      ? acc.counts.map((c, i) => (c === maxCount ? i : -1)).filter((i) => i >= 0)
      : [];

  return {
    total,
    optionCount: n,
    counts: acc.counts,
    stats,
    leaderIndex: tiedIndices.length ? tiedIndices[0] : 0,
    isTie: tiedIndices.length > 1,
    tiedIndices,
    fairness: fairnessScore(acc.counts, total, n),
    meanValue: total > 0 ? acc.valueSum / total : 0,
    leadChanges: acc.leadChanges,
    recentSamples: acc.recent,
  };
}

/** Destiny breaks a tie with one more unbiased draw. */
export function breakTie(tiedIndices: number[]): number {
  if (tiedIndices.length <= 1) return tiedIndices[0] ?? 0;
  return tiedIndices[drawIndex(tiedIndices.length).index];
}

/**
 * Chi-square based uniformity score mapped to 0..1.
 * 1 = a textbook-uniform spread, 0 = everything piled on one option.
 */
function fairnessScore(counts: number[], total: number, n: number): number {
  if (n <= 1 || total <= 0) return 1;
  const expected = total / n;
  let chi2 = 0;
  for (const c of counts) {
    const d = c - expected;
    chi2 += (d * d) / expected;
  }
  const maxChi2 = total * (n - 1);
  return clamp01(1 - chi2 / maxChi2);
}

function clamp01(x: number): number {
  return Math.min(1, Math.max(0, x));
}
