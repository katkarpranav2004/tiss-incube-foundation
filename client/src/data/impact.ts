// Portfolio impact figures shown in the homepage "Our Impact" section.
// Single source for every layout, so the numbers never drift.
// `value` is passed to <CountUp>, which animates every number in the string
// (Indian digit grouping like 1,02,51,000 is preserved).

export interface ImpactStat {
  key: string;
  value: string;
  label: string;
  /** Marks figures that are estimates (the section footnote says so). */
  estimate?: boolean;
}

export const IMPACT_STATS: ImpactStat[] = [
  { key: 'entrepreneurs', value: '400+', label: 'Entrepreneurs & founders supported' },
  { key: 'enterprises', value: '400', label: 'Enterprises incubated (Nano · Micro · Small)' },
  { key: 'lives', value: '10M+', label: 'Estimated lives impacted', estimate: true },
  { key: 'jobs', value: '2,000–4,000', label: 'Jobs at supported enterprises', estimate: true },
];

export const IMPACT_HEADING = {
  eyebrow: 'Our Impact',
  title: 'Reach across our portfolio',
  note: 'Latest available figures. Several values are estimates.',
};

export const IMPACT_CUMULATIVE = {
  lives: '1,02,51,000',
  livesNote: '(over 10 million)',
  suppliers: '1,60,000',
  text: 'suppliers, producers, artisans and farmers across venture value chains',
};
