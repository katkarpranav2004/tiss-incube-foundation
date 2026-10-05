// Partner and field-partnership data for the Partnerships page and its layout variants.

export interface LogoPartner {
  src: string;
  name: string;
  description: string;
}

export interface AcademicPartner {
  name: string;
  /** Official logo, when we have one (full colour, transparent background). */
  logo?: string;
  place: string;
  description: string;
}

export interface FieldPartnership {
  year: string;
  title: string;
  place?: string;
  description: string;
  logo?: string;
}

export const INSTITUTIONAL_PARTNERS: LogoPartner[] = [
  {
    src: '/partners/british-council.png',
    name: 'British Council',
    description:
      "The UK's international organisation for cultural relations and educational opportunities. Partnered with TIF on a Certificate Programme in Technology-Based Social Entrepreneurship (2023), training women in tribal districts of West Bengal and Maharashtra.",
  },
  {
    src: '/partners/british-high-commission.png',
    name: 'British High Commission, New Delhi',
    description:
      "The United Kingdom's diplomatic mission in India, part of TIF's international institutional network supporting cross-border knowledge exchange.",
  },
  {
    src: '/partners/unctad.png',
    name: 'UN UNCTAD',
    description: "The United Nations Conference on Trade and Development — part of TIF's global network of institutional partners and funders.",
  },
  {
    src: '/partners/unesco.png',
    name: 'UNESCO',
    description: "The United Nations Educational, Scientific and Cultural Organization — part of TIF's global network of institutional partners and funders.",
  },
  {
    src: '/partners/birac.png',
    name: 'BIRAC',
    description:
      'Biotechnology Industry Research Assistance Council, Government of India. Official Knowledge Partner to the SPARSH SIIP Programme (2018), later scaled to support 70 tech innovators across two cohorts (2019).',
  },
  {
    src: '/partners/dst.png',
    name: 'Department of Science & Technology',
    description: 'Government of India department behind several national innovation and entrepreneurship initiatives TIF has partnered with, including the National Innovation Foundation.',
  },
  {
    src: '/partners/dbt.png',
    name: 'Department of Biotechnology',
    description: 'Government of India department and institutional partner supporting biotechnology-linked incubation and innovation work.',
  },
  {
    src: '/partners/msde.png',
    name: 'Ministry of Skill Development & Entrepreneurship',
    description: 'Lead Partner for the National Entrepreneurship Award (2017), which TIF helped organise and administer with a managed budget of ₹3 crore.',
  },
];

export const ACADEMIC_PARTNERS: AcademicPartner[] = [
  { name: 'University of Strathclyde', logo: '/partners/intl/strathclyde.png', place: 'Glasgow, United Kingdom', description: "Institutional partner in TIF's international academic network." },
  { name: 'Kennesaw State University', logo: '/partners/intl/kennesaw-state.png', place: 'Georgia, United States', description: "Institutional partner in TIF's international academic network." },
  { name: "King's College", logo: '/partners/intl/kings-college.png', place: 'Kathmandu, Nepal', description: "Institutional partner in TIF's international academic network." },
  { name: 'University of Colombia', place: 'Colombia', description: "Institutional partner in TIF's international academic network." },
  { name: 'Omsk Incubation Center', place: 'Siberia Region, Russian Federation', description: "Institutional partner in TIF's international academic network." },
];

export const FIELD_PARTNERSHIPS: FieldPartnership[] = [
  // Entries with a matching logo asset are listed first.
  { year: '2017', title: 'National Entrepreneurship Award', place: 'with Ministry of Skill Development & Entrepreneurship', description: 'Led the award process nationally, streamlined its administration and managed a budget of ₹3 crore.', logo: '/partners/msde.png' },
  { year: '2019', title: 'SGSITS Incubation Forum', description: 'Joint programme design, idea conceptualisation and mentoring of the core team.', logo: '/leadership/sgsits.png' },
  { year: '2023', title: 'Grassroot to Global: NIF', description: 'Brought budding entrepreneurs and National Innovation Foundation innovators together for mentoring and business development.', logo: '/leadership/nif.png' },
  // Remaining programme and district partnerships, chronological.
  { year: '2012', title: 'DBS', description: 'Supported 41 enterprises with 36 months of mentoring and funding support; managed total funds of ₹5 crore.' },
  { year: '2012', title: 'SRREOSHI', place: 'Durgapur', description: 'Incubating the incubator — training and mentoring focused on marginalised tribal women entrepreneurs.' },
  { year: '2014', title: 'Shivganga Samgra Grameen Vikas Parishad', place: 'Jhabua', description: 'Entrepreneurship as a means of social reform, leading to Jhabua Naturals (organic produce) and Jhabua Craft (bamboo artefacts).' },
  { year: '2014', title: 'Small Business Support Programme', place: 'Kathmandu & Janakpur, Nepal', description: 'Capacity building of NGO partners; training and mentoring young entrepreneurs running micro-enterprises.' },
  { year: '2016', title: 'Small Business Support Programme', place: 'Kashmir Valley', description: 'Training and mentoring young, marginalised entrepreneurs — supporting 100+ micro-enterprises.' },
  { year: '2017', title: 'Impact Assessment Study: BORL', place: 'Bina region', description: 'Studied BORL’s CSR initiatives across 22 villages, informing a strategic CSR framework for future action.' },
  { year: '2019–20', title: 'Government of Arunachal Pradesh', description: 'Programme design support, mentoring and incubation calls in partnership with the state government.' },
  { year: '2020', title: 'Impact Assessment Study: NCST', description: 'Assessed the effectiveness of a government initiative during COVID in tribal districts of Madhya Pradesh, Chhattisgarh and Maharashtra.' },
  { year: '2020', title: 'PMVDY-ESDP', place: 'Maharashtra', description: 'Training and mentoring of the tribal population, and mentoring VDVKs for enterprise creation.' },
  { year: '2021', title: 'Samanvay Mandapam', place: 'Bina', description: 'Agri-entrepreneurship programme for rural youth, formalising agri-related occupations into professions.' },
  { year: '2021', title: 'Knowledge Partner: THINK-B', place: 'Jagdalpur, Bastar', description: 'District Administration partnership supporting 20+ enterprises and Bastar’s first Entrepreneurship Conclave.' },
  { year: '2021', title: 'Nidhi Accelerator: Maker Village', place: 'Kerala', description: 'Knowledge partner supporting 15 enterprises with venture planning, marketing and investment-pitch workshops.' },
  { year: '2022', title: 'Transformation Fellowship Programme', description: 'Supported 14 transgender youth through academic learning, professional development and career readiness.' },
  { year: '2024', title: 'District Incubation Hub', place: 'Durg', description: 'With the District Administration of Durg — 50+ enterprises incubated, anchoring the region’s entrepreneurship ecosystem.' },
];
