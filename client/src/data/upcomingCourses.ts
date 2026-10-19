// Courses announced but not yet open for admission. Shown as "Coming soon" placeholders on the
// Courses page. Content is taken from the TIF programme brochures; no fee is shown until launch.

export interface UpcomingCourse {
  slug: string;
  /** e.g. "Certificate Programme in" */
  kicker: string;
  title: string;
  tagline: string;
  topics: string[];
  /** Hours of classroom/online learning. */
  learningHours: number;
  /** Label for the learning hours tile. */
  learningLabel: string;
  fieldWorkHours: number;
}

export const UPCOMING_COURSES: UpcomingCourse[] = [
  {
    slug: 'social-entrepreneurship',
    kicker: 'Certificate Programme in',
    title: 'Social Entrepreneurship',
    tagline: 'Build ventures that create lasting social impact, from problem to plan to funding.',
    topics: ['Social Impact', 'SDGs', 'Venture Planning', 'Finance', 'Fundraising'],
    learningHours: 180,
    learningLabel: 'Total learning',
    fieldWorkHours: 40,
  },
  {
    slug: 'entrepreneurship-innovation',
    kicker: 'Certificate Programme in',
    title: 'Entrepreneurship & Innovation',
    tagline: 'From idea to investment: ideate, validate, build, plan and raise capital.',
    topics: ['Ideation', 'Innovation', 'Finance', 'Marketing', 'Fundraising'],
    learningHours: 120,
    learningLabel: 'Core learning',
    fieldWorkHours: 40,
  },
];
