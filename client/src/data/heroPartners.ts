// Partnerships highlighted in the homepage hero label. Add a new entry here and the
// label rotates through all of them; with a single partner it cycles that partner's lines.
export interface HeroPartner {
  /** Partner name as it should read, e.g. "Azisly.ai". */
  name: string;
  /** One short line about the partnership. */
  tagline: string;
  /** Year the partnership began. */
  since: string;
  /** Where the label links to. */
  href: string;
}

export const HERO_PARTNERS: HeroPartner[] = [
  {
    name: 'Azisly.ai',
    tagline: 'AI-enabled entrepreneurship education',
    since: '2025',
    href: '/partnerships',
  },
];
