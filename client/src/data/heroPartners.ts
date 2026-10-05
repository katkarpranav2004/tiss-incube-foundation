import { ACADEMIC_PARTNERS } from './partnerships';

// Partnerships shown in the homepage hero ribbon, one after another. Add a new entry to the
// list (newest first) and the ribbon rotates through it.
export interface HeroPartner {
  /** Partner name as it should read, e.g. "Azisly.ai". */
  name: string;
  /** One short line about the partnership (not shown in the ribbon). */
  tagline: string;
  /** Year the partnership began, if relevant. */
  since?: string;
  /** Where the ribbon links to. */
  href: string;
  /** Optional logo shown in place of the name's text (full colour, transparent background). */
  logo?: string;
}

export const HERO_PARTNERS: HeroPartner[] = [
  {
    name: 'Azisly.ai',
    tagline: 'AI-enabled entrepreneurship education',
    since: '2026',
    href: '/partnerships',
    logo: '/partnerships/azisly-logo.png',
  },
  // TIF's international academic network. Only partners with a logo are shown here; the full list is on the Partnerships page.
  ...ACADEMIC_PARTNERS.filter((p) => p.logo).map((p) => ({ name: p.name, tagline: p.place, href: '/partnerships', logo: p.logo })),
];
