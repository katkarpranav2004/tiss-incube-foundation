/** Everything the certificate template needs for one person (as returned by the verify API). */
export interface CertificateData {
  /** CAIE number, shown as the candidate ID, e.g. CAIE-AB12-CD34. */
  caieNumber: string;
  enrollmentNumber?: string | null;
  /** Printed certificate number. */
  certificateNumber?: string | null;
  candidateName: string;
  /** Name in Devanagari for the Hindi half of the certificate (optional). */
  candidateNameHindi?: string | null;
  courseName: string;
  /** ISO date string. */
  issueDate: string;
  batch?: string | null;
  grade?: string | null;
  /** e.g. "Three Months". */
  duration?: string | null;
  /** Candidate photo URL (absolute or an uploads path). */
  photoUrl?: string | null;
}
