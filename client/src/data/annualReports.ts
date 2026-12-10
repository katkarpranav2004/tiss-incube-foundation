// TIF's published annual reports (PDFs hosted in the site's own storage).
// Single source for every annual-reports layout so the content never drifts.

const BASE = 'https://wbjsufymrnlewxexojkz.supabase.co/storage/v1/object/public/uploads/reports';

export interface AnnualReport {
  /** Financial year label, e.g. "2024–25". */
  year: string;
  /** Short year for large display, e.g. "24–25". */
  short: string;
  title: string;
  /** Status tag shown on the card. */
  tag: string;
  description: string;
  /** What the report covers, as short chips. */
  covers: string[];
  size: string;
  url: string;
  latest?: boolean;
}

export const ANNUAL_REPORTS: AnnualReport[] = [
  {
    year: '2025–26',
    short: '25–26',
    title: 'Annual Report 2025–26',
    tag: 'Latest',
    description: 'Regional Initiatives, Incubatee Stories & the Year in Programmes.',
    covers: ['Durg & Jhabua initiatives', 'BPCL Mission LiFE', 'National Startup Day 2026'],
    size: '10.6 MB',
    // Served by the site itself (client/public/reports).
    url: '/reports/annual-report-2025-26.pdf',
    latest: true,
  },
  {
    year: '2024–25',
    short: '24–25',
    title: 'Annual Report 2024–25',
    tag: 'Previous year',
    description: 'Operations Audit, Fellowship Accounts & SROI Outcome Assessment.',
    covers: ['Operations audit', 'Fellowship accounts', 'SROI assessment'],
    size: '3.2 MB',
    url: `${BASE}/annual-report-2024-25.pdf`,
  },
  {
    year: '2023–24',
    short: '23–24',
    title: 'Annual Report 2023–24',
    tag: 'Audit certified',
    description: 'Audited Balance Sheets, CSR Disclosures & Grant Utilization.',
    covers: ['Balance sheets', 'CSR disclosures', 'Grant utilization'],
    size: '2.8 MB',
    url: `${BASE}/annual-report-2023-24.pdf`,
  },
  {
    year: '2022–23',
    short: '22–23',
    title: 'Annual Report 2022–23',
    tag: 'Audit certified',
    description: 'Field Execution Report & Grassroots Beneficiary Verification.',
    covers: ['Field execution', 'Beneficiary verification'],
    size: '2.4 MB',
    url: `${BASE}/annual-report-2022-23.pdf`,
  },
  {
    year: '2021–22',
    short: '21–22',
    title: 'Annual Report 2021–22',
    tag: 'Foundational audit',
    description: 'Inaugural Financial Statements & MCA Statutory Incorporation.',
    covers: ['Financial statements', 'MCA incorporation'],
    size: '1.9 MB',
    url: `${BASE}/annual-report-2021-22.pdf`,
  },
];

export const REPORTS_HEADING = {
  eyebrow: 'Transparency & Reports',
  title: 'Annual Reports',
  blurb: 'As a registered non-profit company, we publish our annual reports for each financial year for public review.',
  range: 'Public Records: 2021 — 2026',
};
