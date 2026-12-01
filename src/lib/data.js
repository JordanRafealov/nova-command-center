function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const N = 30;

function series(seed, total, shape) {
  const rand = mulberry32(seed);
  const raw = Array.from({ length: N }, (_, i) => {
    const t = i / (N - 1);
    return Math.max(0.05, shape(t) * (0.82 + rand() * 0.36));
  });
  // light smoothing so the curve reads as a trend, not noise
  const smooth = raw.map((v, i) => (raw[i - 1] ?? v) * 0.25 + v * 0.5 + (raw[i + 1] ?? v) * 0.25);
  const sum = smooth.reduce((a, b) => a + b, 0);
  return smooth.map((v) => (v / sum) * total);
}

export const DATASETS = {
  today: {
    label: 'Today',
    caption: 'Revenue · today, every 48 minutes',
    total: 4280,
    delta: '+12.4%',
    compare: 'vs. yesterday',
    xLabels: ['12 AM', '6 AM', '12 PM', '6 PM', 'Now'],
    values: series(7, 4280, (t) => 0.25 + Math.exp(-Math.pow((t - 0.55) / 0.2, 2)) * 1.4 + t * 0.3),
  },
  week: {
    label: 'Week',
    caption: 'Revenue · last 7 days',
    total: 27940,
    delta: '+18.2%',
    compare: 'vs. last week',
    xLabels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    values: series(21, 27940, (t) => 0.7 + Math.sin(t * Math.PI * 6 - 1.2) * 0.28 + t * 0.5),
  },
  month: {
    label: 'Month',
    caption: 'Revenue · last 30 days',
    total: 112480,
    delta: '+31.6%',
    compare: 'vs. last month',
    xLabels: ['Nov 2', 'Nov 9', 'Nov 16', 'Nov 23', 'Dec 1'],
    values: series(42, 112480, (t) => 0.45 + t * 1.1 + Math.sin(t * 9) * 0.12),
  },
};

const NICE_STEPS = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];

/** Axis max that divides into 4 round ticks. */
export function niceMax(values) {
  const step = (Math.max(...values) * 1.1) / 4;
  const mag = Math.pow(10, Math.floor(Math.log10(step)));
  const nice = NICE_STEPS.find((s) => s * mag >= step) * mag;
  return nice * 4;
}
