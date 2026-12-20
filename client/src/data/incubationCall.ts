// Call for Incubation Programme (next cohort), as announced on TIF's LinkedIn page
// and on the official poster. Single source for the homepage banner and the
// /call-for-incubation page. Keep wording faithful to those sources: no invented
// eligibility, funding amounts, duration, fees or selection criteria.

export interface IncubationCall {
  /** Master switch: false hides the homepage banner and the page shows "not open". */
  published: boolean;
  path: string;
  title: string;
  subtitle: string;
  /** Lead paragraph and supporting lines, from the LinkedIn announcement. */
  lead: string;
  intro: string[];
  /** The four offers printed on the poster. */
  offers: { title: string; text: string; icon: 'mentoring' | 'training' | 'network' | 'funding' }[];
  /** Further benefits listed in the LinkedIn announcement. */
  benefits: string[];
  /** Applications close at the end of this day, India time. */
  deadline: { iso: string; label: string };
  contactEmail: string;
  /** Google Form behind https://lnkd.in/deQraX_6 (checked 20 Dec 2026). */
  applyUrl: string;
  sourceUrl: string;
  poster: { src: string; full: string; og: string; width: number; height: number; alt: string };
}

export const INCUBATION_CALL: IncubationCall = {
  published: true,
  path: '/call-for-incubation',
  title: 'Call for Incubation Programme',
  subtitle: 'Dream. Innovate. Build. Scale.',
  lead: "Applications are now open for the next cohort of TISS Incube Foundation's Incubation Programme.",
  intro: [
    'Are you a passionate entrepreneur, innovator, or early-stage startup founder with an idea that can create meaningful impact?',
    'Join an ecosystem designed to help you transform your vision into a successful venture.',
  ],
  offers: [
    { icon: 'mentoring', title: 'Business Mentoring', text: 'Expert mentorship and handholding.' },
    { icon: 'training', title: 'Workshops and Training', text: 'Business and growth support.' },
    { icon: 'network', title: 'Network Support', text: 'Networking with industry leaders and investors.' },
    { icon: 'funding', title: 'Funding Opportunities', text: 'Access to resources and opportunities.' },
  ],
  benefits: [
    'Expert Mentorship and Handholding',
    'Networking with Industry Leaders and Investors',
    'Business and Growth Support',
    'Access to Resources and Opportunities',
    'A Collaborative Startup Community',
  ],
  deadline: { iso: '2026-12-25T23:59:59+05:30', label: '25 December 2026' },
  contactEmail: 'tif@tissincubefoundation.com',
  applyUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSdVyNUFI_QGhwxPB-5_BX4bYicYtNDP8h3MLq4lowB8GTZDUQ/viewform',
  sourceUrl: 'https://www.linkedin.com/posts/tissincubefoundation_incubationcall-startupindia-innovation-activity-7538564390946562063-ux5e',
  poster: {
    src: '/announcements/incubation-call-2026-poster.webp',
    full: '/announcements/incubation-call-2026-poster.jpg',
    og: '/announcements/incubation-call-2026-og.jpg',
    width: 1000,
    height: 1294,
    alt: 'TISS Incube Foundation poster: Call for Incubation Programme. Business Mentoring, Workshop and Training, Network Support, Funding Opportunity. Application deadline 25 December 2026. Contact tif@tissincubefoundation.com.',
  },
};

/** Whole days left until the deadline (0 on the last day), or null once it has passed. */
export function daysLeft(call: IncubationCall, now = new Date()): number | null {
  const ms = new Date(call.deadline.iso).getTime() - now.getTime();
  if (ms < 0) return null;
  return Math.floor(ms / 86_400_000);
}

/** Open = switched on and the deadline has not passed. */
export function isCallOpen(call: IncubationCall, now = new Date()): boolean {
  return call.published && daysLeft(call, now) !== null;
}
