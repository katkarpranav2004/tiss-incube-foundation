// TIF's course catalogue. Content from the official programme brochure
// (public/courses/ai-entrepreneurship/brochure.pdf).

const A = '/courses/ai-entrepreneurship';

export interface Mentor {
  name: string;
  role: string;
  org: string;
  credential?: string;
  bio?: string;
  photo: string;
}

export interface TifCourse {
  slug: string;
  kicker: string;
  title: string;
  tagline: string;
  summary: string;
  about: string[];
  mode: string;
  duration: string;
  hours: { learning: number; proving: number; total: number };
  // Amounts as charged on the Cashfree payment pages (GST 18% added there).
  fee: { amount: number; note: string; registration: number };
  eligibility: string;
  audience: string;
  cover: string;
  brochure: string;
  certificate: string;
  domains: string[];
  pillars: { title: string; text: string }[];
  modules: { title: string; text: string }[];
  tools: string[];
  assessment: { hours: number; title: string; text: string }[];
  why: { title: string; text: string }[];
  mentors: Mentor[];
  guestMentors: Mentor[];
  merch: { name: string; image: string }[];
  faqs: { q: string; a: string }[];
}

export const AI_ENTREPRENEURSHIP: TifCourse = {
  slug: 'ai-driven-entrepreneurship-innovation',
  kicker: 'Certificate Program',
  title: 'AI-Driven Entrepreneurship & Innovation',
  tagline: 'Learn from industry experts. Build for what’s next.',
  summary:
    'A 3-month online certificate program that pairs entrepreneurship fundamentals with hands-on AI tools — so you can spot opportunities, test business models and become AI corporate-ready.',
  about: [
    'Built by TISS Incube Foundation — a joint initiative of the Tata Institute of Social Sciences and BMCWS — this program turns decades of entrepreneurship training and enterprise mentoring into a practical, AI-first learning journey.',
    'Over three months you learn how businesses are modelled, marketed, priced and planned, and how to use today’s AI and analytics tools to make faster, better decisions. You then prove it through assignments, a data-driven business report and a final pitch — and earn a verifiable certificate from TIF.',
  ],
  mode: 'Online',
  duration: '3 Months',
  hours: { learning: 72, proving: 18, total: 90 },
  fee: { amount: 4999, note: '+ GST', registration: 499 },
  eligibility: 'Students pursuing a UG or PG degree',
  audience:
    'Anyone who wants to develop an entrepreneurial mindset, build practical skills, and become AI corporate-ready.',
  cover: `${A}/cover.webp`,
  brochure: `${A}/brochure.pdf`,
  certificate: `${A}/certificate.webp`,
  domains: ['Supply Chain', 'Data Analysis', 'Marketing', 'Finance', 'HR'],
  pillars: [
    { title: 'Expert Guidance', text: 'Mentored by TIF leadership and industry practitioners.' },
    { title: 'Practical Learning', text: 'Assignments, live problems and a real business report.' },
    { title: 'Real Career Impact', text: 'Corporate-ready skills and access to opportunities.' },
  ],
  modules: [
    { title: 'Business Models & Entrepreneurship', text: 'Understand business models and opportunity evaluation.' },
    { title: 'Marketing', text: 'Learn market research, market analysis and go-to-market strategies.' },
    { title: 'Costing, Pricing & Financial Analysis', text: 'Build financial acumen for real business decisions.' },
    { title: 'Data Analysis', text: 'Develop people insights and data-driven decision-making skills.' },
    { title: 'Enterprise Planning', text: 'Design processes, resources and execution plans.' },
    { title: 'AI Corporate Readiness', text: 'Build AI skills, tools knowledge and workplace readiness for future careers.' },
  ],
  tools: ['Power BI', 'Tableau', 'Excel', 'Google Analytics', 'Notion', 'Perplexity', 'NotebookLM'],
  assessment: [
    { hours: 6, title: 'Assignments', text: 'Solve real problems. Build practical skills.' },
    { hours: 6, title: 'Business Report', text: 'Turn data into insights. Make informed decisions.' },
    { hours: 6, title: 'Pitch + Exam', text: 'Present. Get certified. Showcase your learning.' },
  ],
  why: [
    { title: 'Corporate-ready skill sets', text: 'Learn industry-relevant skills that companies look for.' },
    { title: 'AI for a brighter career', text: 'Gain practical AI skills to stay ahead and be future-ready.' },
    { title: 'Real-world problem & solution mapping', text: 'Learn problem and solution mapping through hands-on projects.' },
    { title: 'Certification with recognition', text: 'Earn a verifiable certificate from TISS Incube Foundation.' },
    { title: 'Access to career opportunity & growth', text: 'Get guidance from industry experts and access to placement opportunities.' },
  ],
  mentors: [
    {
      name: 'Prof. Satyajit Majumdar',
      role: 'Managing Director',
      org: 'TISS Incube Foundation',
      credential: 'Alumnus of BITS Pilani · Strategic Advisor',
      bio: '45+ years in entrepreneurship, growth strategy, strategic management and CSR. Former Professor & Dean at TISS Mumbai and recipient of the Dr. V.G. Patel Memorial Award 2023.',
      photo: `${A}/mentor-majumdar.webp`,
    },
    {
      name: 'Mr. Sujay Dixit',
      role: 'Chief Executive Officer',
      org: 'TISS Incube Foundation',
      credential: 'Alumnus, XLRI · Marketing & Strategy Leader',
      bio: 'Instrumentation engineer and XLRI Jamshedpur alumnus with leadership roles in marketing and brand management across the pharmaceutical and consumer sectors.',
      photo: `${A}/mentor-dixit.webp`,
    },
    {
      name: 'Mr. Prasun Choudhary',
      role: 'Founder',
      org: 'Azisly.ai',
      credential: 'Alumnus, IIT KGP & LBS',
      bio: 'Two decades of corporate leadership across 4 continents and 13 countries, bringing a global view to where technology, business and innovation meet.',
      photo: `${A}/mentor-prasun.webp`,
    },
  ],
  guestMentors: [
    { name: 'Mr. Niraj Kumar Mishra', role: 'Founder', org: 'eleRide', photo: `${A}/guest-niraj.webp` },
    { name: 'Mr. Mohit Sharma', role: 'AGM', org: 'Origen Realty', photo: `${A}/guest-mohit.webp` },
    { name: 'Mr. Bhuvnesh Kumar', role: 'AGM', org: 'StayVista', photo: `${A}/guest-bhuvnesh.webp` },
  ],
  merch: [
    { name: 'T-Shirt', image: `${A}/merch-tshirt.webp` },
    { name: 'Bottle', image: `${A}/merch-bottle.webp` },
    { name: 'Diary', image: `${A}/merch-diary.webp` },
  ],
  faqs: [
    { q: 'How long is the program and how is it delivered?', a: 'It runs for 3 months, fully online: 72 hours of learning plus 18 hours of assessed work — 90 certified hours in total.' },
    { q: 'Who can enrol?', a: 'Students currently pursuing an undergraduate (UG) or postgraduate (PG) degree.' },
    { q: 'How do I register?', a: 'Click “Register now”, pay the registration fee or the full fee through the secure Cashfree page, then fill the registration form (you’ll need to sign in with a Google account). Keep your payment reference handy — the form asks for it.' },
    { q: 'What does it cost?', a: 'The full course fee is ₹4,999 + GST. You can also start by paying the ₹499 + GST registration fee to reserve your seat. Your registration is confirmed once the payment is made and the registration form is submitted.' },
    { q: 'Will I get a certificate?', a: 'Yes. After completing the assignments, business report and final pitch + exam, you receive a verifiable certificate from TISS Incube Foundation.' },
    { q: 'Is there anything else included?', a: 'Every learner receives a TIF merchandise kit — a T-shirt, a bottle and a diary.' },
  ],
};

export const COURSES: TifCourse[] = [AI_ENTREPRENEURSHIP];

export const getCourse = (slug?: string) => COURSES.find((c) => c.slug === slug);

export const formatINR = (n: number) => `₹${n.toLocaleString('en-IN')}`;
