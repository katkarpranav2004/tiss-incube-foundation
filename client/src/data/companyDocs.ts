// Company details shown on the About page. Documents are displayed as images in a view-only
// viewer (no download link). To add a document, export each page as an image into
// `client/public/company/`, make a top-of-page crop for the thumbnail, and add an entry below.

export interface CompanyFact {
  label: string;
  value: string;
  /** Spans both columns of the facts grid. */
  wide?: boolean;
}

export interface CompanyDoc {
  id: string;
  title: string;
  issuer: string;
  note?: string;
  thumbnail: string;
  /** Pixel size of the thumbnail, so the card keeps its shape while it loads. */
  thumbSize: [number, number];
  pages: string[];
}

export interface FoundingDirector {
  name: string;
  role: string;
  detail: string;
  photo: string;
  /** CSS object-position for the photo crop. */
  photoPos?: string;
  logos: { src: string; name: string }[];
}

export const COMPANY_FACTS: CompanyFact[] = [
  { label: 'Registered name', value: 'TISS Incube Foundation' },
  { label: 'Incorporated on', value: '25 February 2022' },
  { label: 'Corporate Identity Number (CIN)', value: 'U85100PN2022NPL208901', wide: true },
  { label: 'Company type', value: 'Section 8 not-for-profit, limited by guarantee' },
  { label: 'Registered with', value: 'Registrar of Companies, Ministry of Corporate Affairs' },
  {
    label: 'Registered office',
    value: 'The Mumbai Mata Bal Sangopan Kendra, 1929 Wada Road, Tal Khed, Rajgurunagar, Pune, Maharashtra 410505',
    wide: true,
  },
];

export const COMPANY_DOCS: CompanyDoc[] = [
  {
    id: 'certificate-of-incorporation',
    title: 'Certificate of Incorporation',
    issuer: 'Government of India · Ministry of Corporate Affairs',
    note: 'Issued 25 February 2022 under the Companies Act, 2013.',
    thumbnail: '/company/certificate-of-incorporation-thumb.webp',
    thumbSize: [960, 416],
    pages: ['/company/certificate-of-incorporation.webp'],
  },
];

export const FOUNDING_DIRECTORS: FoundingDirector[] = [
  {
    name: 'Prof. Satyajit Majumdar',
    role: 'Founding Director',
    detail: 'Managing Director, TIF · Former Professor & Dean, School of Management and Labour Studies, Tata Institute of Social Sciences, Mumbai.',
    photo: '/team/majumdar.jpg',
    logos: [
      { src: '/leadership/tiss.png', name: 'Tata Institute of Social Sciences' },
      { src: '/leadership/coal-india.png', name: 'Coal India' },
      { src: '/leadership/isi.png', name: 'Indian Statistical Institute' },
      { src: '/leadership/tapmi.png', name: 'TAPMI' },
      { src: '/leadership/sgsits.png', name: 'SGSITS Indore' },
      { src: '/leadership/bits-pilani.png', name: 'BITS Pilani' },
    ],
  },
  {
    name: 'Dr. Madhav Sathe',
    role: 'Founding Director',
    detail: 'Anaesthesiologist — Bombay Hospital & Breach Candy Hospital · Secretary, BMCWS · Visiting Faculty, TISS Mumbai & University of Mumbai.',
    photo: '/team/sathe.jpg',
    photoPos: '45% 28%',
    logos: [
      { src: '/leadership/bombay-hospital.png', name: 'Bombay Hospital' },
      { src: '/leadership/breach-candy.png', name: 'Breach Candy Hospital Trust' },
      { src: '/leadership/bmcws.png', name: 'Bombay Mothers and Children Welfare Society' },
      { src: '/leadership/mumbai-university.png', name: 'University of Mumbai' },
    ],
  },
];
