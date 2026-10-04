const ONES = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
];

const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

const ORDINAL_ONES = [
  '',
  'First',
  'Second',
  'Third',
  'Fourth',
  'Fifth',
  'Sixth',
  'Seventh',
  'Eighth',
  'Ninth',
  'Tenth',
  'Eleventh',
  'Twelfth',
  'Thirteenth',
  'Fourteenth',
  'Fifteenth',
  'Sixteenth',
  'Seventeenth',
  'Eighteenth',
  'Nineteenth',
];

const MONTHS_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const MONTHS_HI = [
  'जनवरी',
  'फरवरी',
  'मार्च',
  'अप्रैल',
  'मई',
  'जून',
  'जुलाई',
  'अगस्त',
  'सितंबर',
  'अक्टूबर',
  'नवंबर',
  'दिसंबर',
];

const DEVANAGARI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];

/** Words for 1..99, hyphenated above twenty (e.g. "Twenty-Five"). */
function below100(n: number): string {
  if (n < 20) return ONES[n];
  const t = TENS[Math.floor(n / 10)];
  const o = ONES[n % 10];
  return o ? `${t}-${o}` : t;
}

/** Words for 1..9999 (e.g. 2025 -> "Two Thousand Twenty-Five"). */
function yearWords(n: number): string {
  const parts: string[] = [];
  const thousands = Math.floor(n / 1000);
  const hundreds = Math.floor((n % 1000) / 100);
  const rest = n % 100;
  if (thousands) parts.push(`${ONES[thousands]} Thousand`);
  if (hundreds) parts.push(`${ONES[hundreds]} Hundred`);
  if (rest) parts.push(below100(rest));
  return parts.join(' ');
}

/** Ordinal words for a day of month (1..31). */
function ordinalDay(d: number): string {
  if (d < 20) return ORDINAL_ONES[d];
  const t = Math.floor(d / 10);
  const o = d % 10;
  if (o === 0) return `${TENS[t].slice(0, -1)}ieth`; // Twentieth, Thirtieth
  return `${TENS[t]}-${ORDINAL_ONES[o]}`;
}

function parseUtc(iso: string): { y: number; m: number; d: number } | null {
  if (!iso) return null;
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return null;
  const y = dt.getUTCFullYear();
  if (y < 1 || y > 9999) return null;
  return { y, m: dt.getUTCMonth(), d: dt.getUTCDate() };
}

function toDevanagari(n: number): string {
  return String(n)
    .split('')
    .map((c) => DEVANAGARI_DIGITS[Number(c)] ?? c)
    .join('');
}

/** "Twenty-Sixth day of September, Two Thousand Twenty-Five" ('' for invalid input). */
export function dateInWords(iso: string): string {
  const p = parseUtc(iso);
  if (!p) return '';
  return `${ordinalDay(p.d)} day of ${MONTHS_EN[p.m]}, ${yearWords(p.y)}`;
}

/** "२६ सितंबर २०२५" ('' for invalid input). */
export function dateInHindi(iso: string): string {
  const p = parseUtc(iso);
  if (!p) return '';
  return `${toDevanagari(p.d)} ${MONTHS_HI[p.m]} ${toDevanagari(p.y)}`;
}
