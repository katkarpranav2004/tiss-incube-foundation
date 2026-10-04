// Highlights from the TIF Venture Portfolio brochure ("The TIF value in the market").
// Shown on the homepage; every figure and award here is taken from that brochure.

export interface VentureStat {
  value: string;
  label: string;
  venture: string;
  href: string;
}

export interface Recognition {
  year: string;
  award: string;
  venture: string;
  href: string;
}

export const VENTURE_STATS: VentureStat[] = [
  { value: '600+', label: 'women trained as delivery professionals', venture: 'Even Cargo', href: '/events/story/even-cargo' },
  { value: '1,800+', label: 'tribal and rural youth impacted', venture: 'Unexplored Bastar', href: '/events/story/unexplored-bastar' },
  { value: '5,000+', label: 'farmers reached across 80 crops', venture: 'XEN Farms', href: '/events/story/xen-farms' },
  { value: '₹1 Cr', label: 'raised on Shark Tank India', venture: 'Sahayatha', href: '/events/story/sahayatha-healthcare' },
  { value: '350+', label: 'women in direct employment', venture: 'Even Cargo', href: '/events/story/even-cargo' },
];

export const RECOGNITION: Recognition[] = [
  { year: '2014', award: 'Global Social Venture Competition, UC Berkeley', venture: 'Sampurn(e)arth', href: '/events/story/sampurnearth' },
  { year: '2015', award: 'Young Social Entrepreneur Award, Singapore', venture: 'Even Cargo', href: '/events/story/even-cargo' },
  { year: '2017', award: 'Best Social Enterprise, National Entrepreneurship Awards', venture: 'Sampurn(e)arth', href: '/events/story/sampurnearth' },
  { year: '2019', award: 'Best Tourism Startup, National Entrepreneurship Awards', venture: 'Unexplored Bastar', href: '/events/story/unexplored-bastar' },
  { year: '2022', award: 'Stanford Seed Spark South East Asia', venture: 'XEN Farms', href: '/events/story/xen-farms' },
  { year: '2023', award: 'Indian Responsible Tourism Award, Outlook Traveller', venture: 'Unexplored Bastar', href: '/events/story/unexplored-bastar' },
  { year: '2023', award: 'BIRAC SPARSH Award of Excellence', venture: 'ForschMedX', href: '/events/story/forschmedx-trachease' },
  { year: '2025', award: 'India’s Best Design Project Award', venture: 'ForschMedX', href: '/events/story/forschmedx-trachease' },
  { year: '2025', award: 'CavinKare ChinniKrishnan Innovation Award', venture: 'Sahayatha', href: '/events/story/sahayatha-healthcare' },
  { year: '2025', award: 'Janhit Jagran Social Impact Award', venture: 'XEN Farms', href: '/events/story/xen-farms' },
];

export const TRUSTED_BY = ['Tata Group', 'EY', 'Coca-Cola', 'Unilever', 'BARC', 'Amazon', 'Flipkart', 'Hospitals & NGOs'];

export const BACKED_BY = ['BIRAC', 'Villgro', 'IRMA iSEED', 'Stanford Seed', 'Yale SOM', 'Startup Punjab'];
