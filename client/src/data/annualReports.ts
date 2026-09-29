// TIF's published annual reports (public PDFs on tissincubefoundation.com).
// Single source for every annual-reports layout so the content never drifts.

const BASE = 'https://tissincubefoundation.com/wp-content/uploads/2025/12';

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
    year: '2024–25',
    short: '24–25',
    title: 'Annual Report 2024–25',
    tag: 'Latest',
    description: 'Operations Audit, Fellowship Accounts & SROI Outcome Assessment.',
    covers: ['Operations audit', 'Fellowship accounts', 'SROI assessment'],
    size: '3.2 MB',
    url: `${BASE}/Incubation-Centre-Annual-Report-2024-25.pdf`,
    latest: true,
  },
  {
    year: '2023–24',
    short: '23–24',
    title: 'Annual Report 2023–24',
    tag: 'Audit certified',
    description: 'Audited Balance Sheets, CSR Disclosures & Grant Utilization.',
    covers: ['Balance sheets', 'CSR disclosures', 'Grant utilization'],
    size: '2.8 MB',
    url: `${BASE}/TIF-Annual-Report-2023-24.pdf`,
  },
  {
    year: '2022–23',
    short: '22–23',
    title: 'Annual Report 2022–23',
    tag: 'Audit certified',
    description: 'Field Execution Report & Grassroots Beneficiary Verification.',
    covers: ['Field execution', 'Beneficiary verification'],
    size: '2.4 MB',
    url: `${BASE}/TIF-Annual-Report-2022-23.pdf`,
  },
  {
    year: '2021–22',
    short: '21–22',
    title: 'Annual Report 2021–22',
    tag: 'Foundational audit',
    description: 'Inaugural Financial Statements & MCA Statutory Incorporation.',
    covers: ['Financial statements', 'MCA incorporation'],
    size: '1.9 MB',
    url: `${BASE}/TIF-Annual-Report-2021-22.pdf`,
  },
];

export const REPORTS_HEADING = {
  eyebrow: 'Transparency & Reports',
  title: 'Annual Reports',
  blurb: 'As a registered non-profit company, we publish our annual reports for each financial year for public review.',
  range: 'Public Records: 2021 — 2025',
};
