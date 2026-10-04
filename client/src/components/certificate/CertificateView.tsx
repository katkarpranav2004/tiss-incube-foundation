import { useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { CertificateData } from "./types";
import { dateInHindi, dateInWords } from "./dateWords";

const CANVAS_W = 794;
const CANVAS_H = 1123;

const GREEN = "#1E6B3A";
const GOLD = "#C59B27";
const INK = "#222222";

const SERIF =
  "'EB Garamond', 'Cormorant Garamond', Georgia, 'Times New Roman', serif";
const DEVA = "'Noto Serif Devanagari', 'Noto Sans Devanagari', 'Mangal', serif";

const FONT_CSS = `
@import url('https://fonts.googleapis.com/css2?family=EB+Garamond:wght@500;600;700&family=Noto+Serif+Devanagari:wght@400;600;700&display=swap');

#certificate-print-root, #certificate-print-root * {
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}

@media print {
  @page { size: A4; margin: 0; }
  html, body {
    margin: 0 !important;
    padding: 0 !important;
    height: ${CANVAS_H}px !important;
    overflow: hidden !important;
    background: #ffffff !important;
  }
  body * { visibility: hidden; }
  #certificate-print-root, #certificate-print-root * { visibility: visible; }
  #certificate-print-root {
    position: fixed !important;
    left: 0 !important;
    top: 0 !important;
    width: ${CANVAS_W}px !important;
    max-width: none !important;
    margin: 0 !important;
    box-shadow: none !important;
  }
  #certificate-print-root .cert-scale-wrapper {
    width: ${CANVAS_W}px !important;
    height: ${CANVAS_H}px !important;
    overflow: visible !important;
  }
  #certificate-print-root .cert-canvas {
    transform: none !important;
  }
}
`;

/** Prints the page so that only the certificate is visible (A4, no margins). */
export function printCertificate(): void {
  window.print();
}

const isAiCourse = (courseName: string): boolean =>
  /\bai\b|artificial/i.test(courseName);

function nameFontSize(name: string, base: number): number {
  const len = name.length;
  if (len > 44) return Math.round(base * 0.66);
  if (len > 34) return Math.round(base * 0.78);
  if (len > 26) return Math.round(base * 0.9);
  return base;
}

interface CertificateViewProps {
  data: CertificateData;
}

export default function CertificateView({ data }: CertificateViewProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [failedPhoto, setFailedPhoto] = useState<string | null>(null);

  useLayoutEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      if (w > 0) setScale(w / CANVAS_W);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const {
    caieNumber,
    enrollmentNumber,
    certificateNumber,
    candidateName,
    candidateNameHindi,
    courseName,
    issueDate,
    batch,
    grade,
    duration,
    photoUrl,
  } = data;

  const hindiName = candidateNameHindi?.trim() || "";
  const durationText = duration?.trim() || "Three Months";
  const showHindiCourse = isAiCourse(courseName);
  const showPhoto = Boolean(photoUrl) && failedPhoto !== photoUrl;
  const englishDate = dateInWords(issueDate);
  const hindiDate = dateInHindi(issueDate);

  const labelStyle: CSSProperties = {
    fontFamily: SERIF,
    fontWeight: 700,
    fontSize: 14,
    letterSpacing: "0.04em",
    color: GREEN,
    textTransform: "uppercase",
  };
  const valueStyle: CSSProperties = {
    fontFamily: SERIF,
    fontWeight: 700,
    fontSize: 13.5,
    color: GREEN,
    marginTop: 6,
    overflowWrap: "anywhere",
  };

  const columns: Array<[string, string]> = [
    ["Batch", batch?.trim() || "—"],
    ["Duration", durationText],
    ["Grade", grade?.trim() || "—"],
    ["Certificate No.", certificateNumber?.trim() || caieNumber],
  ];

  return (
    <figure
      id="certificate-print-root"
      aria-label={`Certificate of ${candidateName}`}
      className="mx-auto w-full max-w-[794px] bg-white shadow-[0_10px_40px_-12px_rgba(20,60,35,0.35)]"
      style={{ margin: "0 auto" }}
    >
      <style>{FONT_CSS}</style>
      <div
        ref={wrapperRef}
        className="cert-scale-wrapper relative w-full overflow-hidden"
        style={{ height: CANVAS_H * scale }}
      >
        <div
          className="cert-canvas absolute left-0 top-0"
          style={{
            width: CANVAS_W,
            height: CANVAS_H,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
            background:
              "radial-gradient(ellipse at 18% 12%, #F4FAF4 0%, rgba(244,250,244,0) 55%), radial-gradient(ellipse at 85% 70%, #DDEEE2 0%, rgba(221,238,226,0) 55%), linear-gradient(160deg, #EAF5EC 0%, #E3F1E7 50%, #EDF6EC 100%)",
            color: INK,
            fontFamily: SERIF,
            overflow: "hidden",
          }}
        >
          {/* Faint marbling */}
          <svg
            aria-hidden="true"
            width={CANVAS_W}
            height={CANVAS_H}
            viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              opacity: 0.22,
              pointerEvents: "none",
            }}
          >
            <filter id="cert-marble" x="0" y="0" width="100%" height="100%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.006 0.012"
                numOctaves="4"
                seed="7"
              />
              <feColorMatrix
                type="matrix"
                values="0 0 0 0 0.12  0 0 0 0 0.42  0 0 0 0 0.23  0 0 0 1.6 -0.55"
              />
            </filter>
            <rect width="100%" height="100%" filter="url(#cert-marble)" />
          </svg>

          {/* Double green border with gold hairlines */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 14,
              border: `1.5px solid ${GREEN}`,
            }}
          />
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 20,
              border: `1px solid ${GOLD}`,
            }}
          />
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 25,
              border: `5px solid ${GREEN}`,
            }}
          />
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 33,
              border: `1px solid ${GOLD}`,
            }}
          />

          {/* Logo */}
          <img
            src="/logo.png"
            alt="TISS Incube Foundation"
            style={{
              position: "absolute",
              left: 54,
              top: 50,
              width: 136,
              height: "auto",
            }}
          />

          {/* Photo */}
          <div style={{ position: "absolute", right: 56, top: 52, width: 94 }}>
            <div
              style={{
                width: 94,
                height: 94,
                border: `1.5px solid ${GREEN}`,
                background: "rgba(255,255,255,0.55)",
                boxSizing: "border-box",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
              }}
            >
              {showPhoto ? (
                <img
                  src={photoUrl ?? undefined}
                  alt={`Photo of ${candidateName}`}
                  referrerPolicy="no-referrer"
                  onError={() => setFailedPhoto(photoUrl ?? null)}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    display: "block",
                  }}
                />
              ) : (
                <span
                  style={{ fontFamily: SERIF, fontSize: 12, color: "#555" }}
                >
                  Photo
                </span>
              )}
            </div>
            <div
              style={{
                marginTop: 5,
                textAlign: "right",
                fontFamily: SERIF,
                fontSize: 8,
                lineHeight: "11px",
                color: "#444",
                whiteSpace: "nowrap",
              }}
            >
              <div>CAND ID: {caieNumber}</div>
              <div>Enrollment No: {enrollmentNumber?.trim() || "—"}</div>
            </div>
          </div>

          {/* Main text column */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 104,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              padding: "0 80px",
            }}
          >
            <div
              style={{
                fontFamily: DEVA,
                fontWeight: 600,
                fontSize: 21,
                lineHeight: "30px",
                color: INK,
              }}
            >
              टिस इन्क्यूब फाउंडेशन
            </div>
            <div
              style={{
                fontFamily: SERIF,
                fontWeight: 500,
                fontSize: 19,
                lineHeight: "22px",
                color: INK,
              }}
            >
              TISS Incube Foundation
            </div>
            <div
              aria-hidden="true"
              style={{
                width: 386,
                height: 2,
                marginTop: 10,
                background: `linear-gradient(90deg, rgba(197,155,39,0), ${GOLD} 12%, ${GOLD} 88%, rgba(197,155,39,0))`,
              }}
            />

            <div
              style={{
                fontFamily: DEVA,
                fontSize: 15,
                lineHeight: "24px",
                marginTop: 16,
                color: INK,
              }}
            >
              शासी मंडल, कार्यक्रम समिति की अनुशंसा पर प्रदान करता है
            </div>
            {hindiName ? (
              <>
                <div
                  style={{
                    fontFamily: DEVA,
                    fontWeight: 700,
                    fontSize: nameFontSize(hindiName, 25),
                    lineHeight: "36px",
                    marginTop: 8,
                    color: GREEN,
                  }}
                >
                  {hindiName}
                </div>
                <div
                  style={{
                    fontFamily: DEVA,
                    fontSize: 15,
                    lineHeight: "22px",
                    marginTop: 2,
                    color: INK,
                  }}
                >
                  को
                </div>
              </>
            ) : null}
            {showHindiCourse ? (
              <>
                <div
                  style={{
                    fontFamily: DEVA,
                    fontWeight: 700,
                    fontSize: 29,
                    lineHeight: "40px",
                    marginTop: 10,
                    maxWidth: 520,
                    color: GREEN,
                  }}
                >
                  एआई संचालित उद्यमिता एवं नवाचार में प्रमाण पत्र पाठ्यक्रम
                </div>
                <div
                  style={{
                    fontFamily: DEVA,
                    fontSize: 14.5,
                    lineHeight: "24px",
                    marginTop: 12,
                    maxWidth: 600,
                    color: INK,
                  }}
                >
                  की उपाधि प्रदान करता है, जिन्होंने तीन माह के एआई संचालित
                  उद्यमिता एवं नवाचार प्रमाण पत्र पाठ्यक्रम के निर्धारित
                  पाठ्यक्रम एवं सभी निर्धारित आवश्यकताओं को सफलतापूर्वक पूरा
                  किया है। टिस इन्क्यूब फाउंडेशन की मुहर के तहत {hindiDate} को
                  प्रदान।
                </div>
                <div
                  aria-hidden="true"
                  style={{
                    width: 386,
                    height: 1,
                    marginTop: 16,
                    background: `linear-gradient(90deg, rgba(30,107,58,0), ${GREEN} 15%, ${GREEN} 85%, rgba(30,107,58,0))`,
                    opacity: 0.55,
                  }}
                />
              </>
            ) : null}

            <div
              style={{
                fontFamily: SERIF,
                fontWeight: 500,
                fontSize: 17,
                lineHeight: "24px",
                marginTop: showHindiCourse ? 20 : 56,
                maxWidth: 560,
                color: INK,
              }}
            >
              The Governing Board, on the recommendation of the Programme
              Committee, hereby confers this
            </div>
            <div
              style={{
                fontFamily: SERIF,
                fontWeight: 700,
                fontSize: nameFontSize(candidateName, 34),
                lineHeight: "44px",
                marginTop: 10,
                maxWidth: 640,
                color: GREEN,
              }}
            >
              {candidateName}
            </div>
            <div
              style={{
                fontFamily: SERIF,
                fontWeight: 500,
                fontSize: 16,
                lineHeight: "22px",
                marginTop: 2,
              }}
            >
              with the
            </div>
            <div
              style={{
                fontFamily: SERIF,
                fontWeight: 700,
                fontSize: 23,
                lineHeight: "30px",
                marginTop: 8,
                letterSpacing: "0.01em",
                color: GREEN,
              }}
            >
              CERTIFICATE COURSE IN
            </div>
            <div
              style={{
                fontFamily: SERIF,
                fontWeight: 700,
                fontSize: 26,
                lineHeight: "31px",
                maxWidth: 560,
                color: GREEN,
                textTransform: "uppercase",
              }}
            >
              {courseName.toUpperCase()}
            </div>
            <div
              style={{
                fontFamily: SERIF,
                fontWeight: 500,
                fontSize: 16,
                lineHeight: "24px",
                marginTop: 18,
                maxWidth: 650,
                color: INK,
              }}
            >
              who has successfully completed the prescribed curriculum and
              fulfilled all requirements of the {durationText} Certificate
              Course in {courseName} conducted under the aegis of TISS Incube
              Foundation.
            </div>
            <div
              style={{
                fontFamily: SERIF,
                fontWeight: 500,
                fontSize: 16,
                lineHeight: "24px",
                marginTop: 8,
                color: INK,
              }}
            >
              Given under the seal of TISS Incube Foundation on {englishDate}.
            </div>
          </div>

          {/* Batch / duration / grade / certificate no. */}
          <div
            style={{
              position: "absolute",
              left: 70,
              right: 70,
              top: 862,
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              columnGap: 8,
              textAlign: "center",
            }}
          >
            {columns.map(([label, value]) => (
              <div key={label}>
                <div style={labelStyle}>{label}</div>
                <div style={valueStyle}>{value}</div>
              </div>
            ))}
          </div>

          {/* Signatures */}
          {[
            { left: 127, width: 232, role: "MD" },
            { left: 429, width: 238, role: "CEO" },
          ].map((sig) => (
            <div
              key={sig.role}
              style={{
                position: "absolute",
                left: sig.left,
                width: sig.width,
                top: 976,
                textAlign: "center",
              }}
            >
              <div
                style={{ borderTop: `1.5px solid ${INK}`, marginBottom: 6 }}
              />
              <div
                style={{
                  fontFamily: SERIF,
                  fontWeight: 500,
                  fontSize: 13,
                  lineHeight: "18px",
                  color: INK,
                }}
              >
                {sig.role}
              </div>
              <div
                style={{
                  fontFamily: SERIF,
                  fontWeight: 700,
                  fontSize: 13.5,
                  lineHeight: "18px",
                  color: GREEN,
                }}
              >
                TISS Incube Foundation
              </div>
            </div>
          ))}
        </div>
      </div>
    </figure>
  );
}
