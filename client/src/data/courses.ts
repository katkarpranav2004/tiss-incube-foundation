// TIF's course catalogue. Content from the official programme brochures
// (public/courses/<course>/brochure.pdf).

const A = '/courses/ai-entrepreneurship';
const C = '/courses/csr-esg';

export interface Mentor {
  name: string;
  role: string;
  org: string;
  credential?: string;
  bio?: string;
  photo: string;
}

export interface CourseModule {
  title: string;
  text: string;
  hours?: number;
  /** Short badge, e.g. "Field" or "Capstone". */
  tag?: string;
  topics?: string[];
  outcome?: string;
  /** The final assessed module: counted under "Prove it", not "Learn". */
  capstone?: boolean;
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
  /** Label for the duration tile on the course card (default "Duration"). */
  durationLabel?: string;
  hours: { learning: number; proving: number; total: number };
  /** Label under the second number in the hours sum (default "Hours proving it"). */
  provingLabel?: string;
  // Amounts as charged on the Cashfree payment pages (GST 18% added there).
  fee: { amount: number; note: string; registration?: number };
  /** Extra fee lines, e.g. EMI and scholarships. */
  feeNotes?: string[];
  eligibility?: string;
  /** Headline in the eligibility box on the detail page. */
  eligibilityShort?: string;
  audience: string;
  cover: string;
  brochure: string;
  certificate: string;
  domains: string[];
  pillars: { title: string; text: string }[];
  modules: CourseModule[];
  tools: string[];
  toolsLabel?: string;
  assessment: { hours: number; title: string; text: string }[];
  /** How the learning is delivered (detail page). Defaults to the assessment cards. */
  format?: { kicker: string; cards: { value: string; title: string; text: string }[] };
  whyKicker?: string;
  whyTitle?: string;
  stats?: { value: string; label: string }[];
  statsSource?: string;
  why: { title: string; text: string }[];
  careers?: string[];
  mentors: Mentor[];
  guestMentors: Mentor[];
  merch: { name: string; image: string }[];
  credentialsTitle?: string;
  ctaTitle?: string;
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
  eligibilityShort: 'Pursuing UG or PG',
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
    {
      title: 'Business Models & Entrepreneurship',
      text: 'Understand business models and opportunity evaluation.',
      topics: [
        'Entrepreneurial Mindset & Opportunity Identification',
        'Types of Entrepreneurs & Real-World Case Studies',
        'Innovation, Risk & Value Creation',
      ],
    },
    {
      title: 'Marketing',
      text: 'Learn market research, market analysis and go-to-market strategies.',
      topics: ['Customer Needs & Market Segmentation', 'Consumer Behavior & Market Trends', 'Real-World Brands & Marketing Case Studies'],
    },
    {
      title: 'Costing, Pricing & Financial Analysis',
      text: 'Build financial acumen for real business decisions.',
      topics: [
        'Cost Structures, Break-Even & Unit Economics',
        'Pricing Strategies & Financial Models',
        'Financial Statements & Key Metrics',
        'Feasibility Analysis & Risk Assessment',
      ],
    },
    {
      title: 'Data Analysis',
      text: 'Develop people insights and data-driven decision-making skills.',
      topics: [
        'Business Problem Solving with Data',
        'Data Analysis, Visualization & Storytelling',
        'Advanced Analytics & Predictive Insights',
      ],
    },
    {
      title: 'Enterprise Planning',
      text: 'Design processes, resources and execution plans.',
      topics: [
        'Operations Strategy & Process Management',
        'HRMS: Talent Acquisition to Payroll',
        'Strategic Business Planning & Growth Execution',
      ],
    },
    {
      title: 'AI Corporate Readiness',
      text: 'Build AI skills, tools knowledge and workplace readiness for future careers.',
      topics: [
        'Building AI-Powered Solutions for Real-World Problems',
        'Communication, Collaboration & Professional Effectiveness',
        'Pitching Ideas & Storytelling with AI',
      ],
    },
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
    { q: 'How do I register?', a: 'Use the “Ask a query” button on this page and our team will get back to you with the admission and registration details. You can also call or email us using the contact details on this page.' },
    { q: 'What does it cost?', a: 'The full course fee is ₹4,999 + GST. You can also start by paying the ₹499 + GST registration fee to reserve your seat. Your registration is confirmed once the payment is made and the registration form is submitted.' },
    { q: 'Will I get a certificate?', a: 'Yes. After completing the assignments, business report and final pitch + exam, you receive a verifiable certificate from TISS Incube Foundation.' },
    { q: 'Is there anything else included?', a: 'Every learner receives a TIF merchandise kit — a T-shirt, a bottle and a diary.' },
  ],
};

// Mentors shared by TIF's programmes.
const CORE_MENTORS = AI_ENTREPRENEURSHIP.mentors;

export const CSR_ESG: TifCourse = {
  slug: 'csr-esg',
  kicker: 'Certificate Programme',
  title: 'CSR & ESG',
  tagline: 'Learn from experts. CSR design for real impact.',
  summary:
    'A 30-hour certificate programme in Corporate Social Responsibility and Environmental, Social & Governance, delivered online and in the field — from CSR law and ESG frameworks to designing, measuring and presenting a real CSR programme.',
  about: [
    'Built by TISS Incube Foundation — a joint initiative of the Tata Institute of Social Sciences and BMCWS — for professionals who want to lead CSR strategy, navigate ESG and create sustainable impact from business.',
    'Across nine modules you move from the law and the frameworks to materiality, a field need assessment, Theory of Change and Social Return on Investment, and finish by presenting your own CSR programme design to a panel of experts for certification.',
  ],
  mode: 'Online + Field',
  duration: '9 Modules',
  durationLabel: 'Structure',
  hours: { learning: 24, proving: 6, total: 30 },
  provingLabel: 'Hours presenting',
  fee: { amount: 50000, note: '+ GST' },
  feeNotes: ['EMI options available', 'Limited need-based scholarships'],
  audience: 'Professionals who want to lead CSR strategy, navigate ESG and create sustainable impact from business.',
  cover: `${A}/cover.webp`,
  brochure: `${C}/brochure.pdf`,
  certificate: `${C}/certificate.webp`,
  domains: ['CSR', 'Sustainability', 'Net Zero', 'Materiality', 'Impact'],
  pillars: [
    { title: 'Expert Guidance', text: 'Taught by TIF leadership with decades in CSR and enterprise.' },
    { title: 'Practical Learning', text: 'Field-based need assessment and a real CSR programme design.' },
    { title: 'Career Impact', text: 'Skills that map to the CSR and ESG roles organisations hire for.' },
  ],
  modules: [
    {
      title: 'Orientation to CSR',
      text: 'CSR concepts, evolution and the regulatory landscape in India.',
      hours: 3,
      topics: [
        'Evolution of CSR: philanthropy to innovative CSR and shared value',
        'Companies Act, 2013: Section 135 & Schedule VII activities',
        'CSR Rules and amendments: governance, unspent funds, reporting',
        'Roles of the Board, CSR Committee & implementing agencies',
      ],
      outcome: "Interpret CSR obligations and align a company's CSR policy with law.",
    },
    {
      title: 'Orientation to Sustainability & Sustainable Development',
      text: 'Core ideas of sustainability, the SDGs and their link to business.',
      hours: 3,
      topics: [
        'The triple bottom line: people, planet, profit',
        'Sustainable development and the 17 UN SDGs',
        'ESG explained: environmental, social and governance pillars',
        "Sustainability disclosure in India: SEBI's BRSR & BRSR Core",
      ],
      outcome: 'Connect business strategy to the SDGs.',
    },
    {
      title: 'Climate Considerations including Net Zero',
      text: 'Climate risks and opportunities, emissions basics and Net Zero pathways.',
      hours: 3,
      topics: [
        'Climate essentials: physical and transition risks',
        'Greenhouse gas emissions: Scope 1, 2 and 3',
        'Net Zero and carbon neutrality',
        "India's climate commitments, including Net Zero by 2070",
      ],
      outcome: "Assess a company's climate exposure and evaluate Net Zero pathways.",
    },
    {
      title: 'Materiality Assessment',
      text: 'Identifying and prioritising the ESG issues that matter most.',
      hours: 3,
      topics: [
        'Single vs. double materiality',
        'Stakeholder mapping and engagement',
        'Prioritising issues and building a materiality matrix',
        'Linking material issues to strategy, CSR and disclosure',
      ],
      outcome: 'Conduct a materiality assessment and translate the results into clear priorities.',
    },
    {
      title: 'Planning for CSR Programme Design',
      text: 'Setting objectives, stakeholders and resources for a CSR programme.',
      hours: 3,
      topics: [
        'Aligning CSR with strategy, Schedule VII and the SDGs',
        'Selecting thematic areas, geographies, beneficiaries and stakeholders',
        'Collaboration with implementing partners',
        'Budgeting, timelines and risk planning',
      ],
      outcome: 'Draft a CSR programme plan that is strategic and compliant.',
    },
    {
      title: 'Baseline & Need Assessment Fieldwork',
      text: 'Field methods to establish baselines and assess community needs.',
      hours: 3,
      tag: 'Field',
      topics: [
        'Designing baseline surveys and need assessment tools',
        'Participatory methods: FGDs, interviews, community mapping',
        'Sampling, data collection and field ethics',
        'Analysing field data to identify priority needs',
      ],
      outcome: 'Plan and run a field need assessment and establish a measurable baseline.',
    },
    {
      title: 'CSR Programme Design (Theory of Change)',
      text: 'Linking activities to outcomes and long-term impact.',
      hours: 3,
      topics: [
        'Problem tree and solution analysis',
        'Theory of Change: inputs, activities, outputs, outcomes, impact',
        'Logical framework, assumptions and indicators',
        'Sustainability and exit strategy',
      ],
      outcome: 'Design a CSR programme with a clear, testable Theory of Change.',
    },
    {
      title: 'Monitoring & Evaluation (SROI)',
      text: 'Tracking results and valuing impact with Social Return on Investment.',
      hours: 3,
      topics: [
        'M&E frameworks: output, outcome and impact indicators',
        'Monitoring systems, data and dashboards',
        'Impact assessment requirements under the CSR Rules',
        'Social Return on Investment: principles and calculation',
      ],
      outcome: 'Build an M&E plan that measures the social value created for every rupee invested.',
    },
    {
      title: 'Presentation on CSR Programme Design',
      text: 'Present your own CSR programme design for expert review.',
      hours: 6,
      tag: 'Capstone',
      capstone: true,
      topics: [
        'Integrate need assessment, Theory of Change, budget and M&E',
        'Present your programme design to experts',
        'Receive structured feedback',
        'Capstone assessment leading to certification',
      ],
      outcome: 'A complete, board-ready CSR programme design for your professional portfolio.',
    },
  ],
  tools: [
    'UN SDGs',
    'Companies Act · Sec 135',
    'Schedule VII',
    'SEBI BRSR',
    'GHG Protocol (Scope 1-2-3)',
    'Net Zero Pathways',
    'Materiality Matrix',
    'Stakeholder Mapping',
    'PRA & Field Tools',
    'Theory of Change',
    'Logical Framework',
    'SROI',
  ],
  toolsLabel: 'Frameworks & tools you’ll work with',
  assessment: [{ hours: 6, title: 'CSR programme presentation', text: 'Present your CSR programme design to experts. Get certified.' }],
  format: {
    kicker: 'Online classroom & field-based learning',
    cards: [
      { value: '24 hrs', title: 'Core learning', text: '8 modules, 3 hours each. Concepts, frameworks & tools.' },
      { value: 'Field', title: 'Need assessment', text: 'Go to the field. Build baselines. Understand real needs.' },
      { value: '6 hrs', title: 'Presentation', text: 'Present your CSR programme. Get certified.' },
    ],
  },
  whyKicker: 'The opportunity',
  whyTitle: 'Why CSR & ESG, why now?',
  stats: [
    { value: '₹34,900 Cr+', label: 'CSR spent by Indian companies in FY 2023-24' },
    { value: '27,000+', label: 'companies reported CSR spending in FY 2023-24' },
    { value: '₹2.2 Lakh Cr+', label: 'cumulative CSR spend since FY 2014-15' },
  ],
  statsSource: 'Source: National CSR Portal, Ministry of Corporate Affairs (FY 2023-24 data); Companies Act, 2013; SEBI.',
  why: [
    {
      title: 'CSR is a legal mandate',
      text: 'Under Section 135 of the Companies Act, 2013, qualifying companies must spend at least 2% of their average net profits of the preceding three years on CSR.',
    },
    {
      title: 'ESG disclosure is mainstream',
      text: "SEBI's Business Responsibility & Sustainability Report (BRSR) is mandatory for India's top 1,000 listed companies, with BRSR Core adding assurance requirements.",
    },
    {
      title: 'Climate is now a boardroom issue',
      text: 'India has committed to Net Zero by 2070, pushing companies to measure emissions and plan credible transition pathways.',
    },
    {
      title: 'Beyond compliance',
      text: 'Strategically integrate CSR and ESG into business decisions, stakeholder engagement, impact measurement and long-term organisational sustainability.',
    },
  ],
  careers: [
    'CSR Manager / Head of CSR',
    'ESG & Sustainability Analyst',
    'Impact Assessment Specialist',
    'CSR Foundation & NGO Programme Lead',
    'CSR Consultant',
    'Sustainability Consultant',
  ],
  mentors: CORE_MENTORS,
  guestMentors: [],
  merch: [],
  credentialsTitle: 'Learn. Apply. Get certified.',
  ctaTitle: 'Ready to design CSR for real impact?',
  faqs: [
    {
      q: 'How is the programme delivered?',
      a: 'Through online classroom sessions and field-based learning: 8 modules of 3 hours each (24 hours, including a field need assessment), followed by a 6-hour capstone presentation — 30 certified hours in total.',
    },
    { q: 'Who is it for?', a: 'Professionals who want to lead CSR strategy, navigate ESG and create sustainable impact from business.' },
    {
      q: 'How do I register?',
      a: 'Use the “Ask a query” button on this page and our team will get back to you with the admission and registration details. You can also call or email us using the contact details on this page.',
    },
    { q: 'What does it cost?', a: 'The course fee is ₹50,000 + GST. EMI options are available, along with a limited number of need-based scholarships.' },
    {
      q: 'Will I get a certificate?',
      a: 'Yes. After presenting your CSR programme design to the expert panel in the capstone, you receive a verifiable certificate from TISS Incube Foundation.',
    },
  ],
};

export const COURSES: TifCourse[] = [AI_ENTREPRENEURSHIP, CSR_ESG];

export const getCourse = (slug?: string) => COURSES.find((c) => c.slug === slug);

export const formatINR = (n: number) => `₹${n.toLocaleString('en-IN')}`;
