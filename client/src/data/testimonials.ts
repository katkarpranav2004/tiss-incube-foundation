// Video testimonials shown on the homepage. Add a new entry to show another one; the section
// lists every entry, with the first as the featured video. Videos live in the site's own storage.

const STORAGE = 'https://wbjsufymrnlewxexojkz.supabase.co/storage/v1/object/public/uploads/testimonials';

export interface VideoTestimonial {
  id: string;
  name: string;
  role: string;
  /** A short, factual line about the person (taken from TIF's own venture stories). */
  summary: string;
  video: string;
  poster: string;
  /** Page with the full story, if any. */
  storyHref?: string;
}

export const TESTIMONIALS: VideoTestimonial[] = [
  {
    id: 'sruthi-babu',
    name: 'Sruthi Babu',
    role: 'Founder, Sahayatha Healthcare',
    summary:
      'A TIF–SPARSH fellow from Coimbatore whose wheelchair with an integrated commode took 118 design iterations and five prototypes to reach the market, and went on to win ₹1 crore on Shark Tank India.',
    video: `${STORAGE}/sruthi-babu-sahayatha.mp4`,
    poster: '/testimonials/sruthi-babu-poster.jpg',
    storyHref: '/events/story/sahayatha-healthcare',
  },
];
