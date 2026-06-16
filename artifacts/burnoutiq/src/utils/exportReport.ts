import jsPDF from "jspdf";

// ── Color helpers ──────────────────────────────────────────────────────────
type RGB = [number, number, number];

const hex2rgb = (hex: string): RGB => {
  const n = parseInt(hex.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const C = {
  bg: hex2rgb("#0c0a12"),
  bgCard: hex2rgb("#12101e"),
  gold: hex2rgb("#D4AF37"),
  goldLight: hex2rgb("#f5d878"),
  white: hex2rgb("#FDFBF7"),
  gray: hex2rgb("#6b7280"),
  grayLight: hex2rgb("#9ca3af"),
  red: hex2rgb("#EF4444"),
  amber: hex2rgb("#F59E0B"),
  green: hex2rgb("#10B981"),
  blue: hex2rgb("#3B82F6"),
  darkRed: hex2rgb("#7F1D1D"),
  border: hex2rgb("#1f1d30"),
};

const setFill = (pdf: jsPDF, rgb: RGB) => pdf.setFillColor(...rgb);
const setDraw = (pdf: jsPDF, rgb: RGB) => pdf.setDrawColor(...rgb);
const setTxt = (pdf: jsPDF, rgb: RGB) => pdf.setTextColor(...rgb);

// ── Draw rounded rect ──────────────────────────────────────────────────────
const roundedRect = (pdf: jsPDF, x: number, y: number, w: number, h: number, r = 4, fill = true, stroke = false) => {
  if (fill) pdf.roundedRect(x, y, w, h, r, r, stroke ? "FD" : "F");
  else if (stroke) pdf.roundedRect(x, y, w, h, r, r, "S");
};

// ── KPI card ───────────────────────────────────────────────────────────────
const drawKpiCard = (pdf: jsPDF, x: number, y: number, w: number, h: number, label: string, value: string, color: RGB, sub: string) => {
  setFill(pdf, C.bgCard); roundedRect(pdf, x, y, w, h, 5);
  setDraw(pdf, color); pdf.setLineWidth(0.4);
  pdf.roundedRect(x, y, w, h, 5, 5, "S");
  // accent bar
  setFill(pdf, color); roundedRect(pdf, x, y + h - 2, w, 2, 1);
  setTxt(pdf, C.grayLight); pdf.setFontSize(6.5); pdf.setFont("helvetica", "bold");
  pdf.text(label.toUpperCase(), x + 6, y + 10);
  setTxt(pdf, color); pdf.setFontSize(18); pdf.setFont("helvetica", "bold");
  pdf.text(value, x + 6, y + 24);
  setTxt(pdf, C.gray); pdf.setFontSize(6); pdf.setFont("helvetica", "normal");
  pdf.text(sub, x + 6, y + 31);
};

// ── Risk bar ───────────────────────────────────────────────────────────────
const drawRiskBar = (pdf: jsPDF, x: number, y: number, label: string, count: number, pct: number, color: RGB, total: number) => {
  setTxt(pdf, C.grayLight); pdf.setFontSize(7.5); pdf.setFont("helvetica", "normal");
  pdf.text(label, x, y + 3);
  // bar track
  setFill(pdf, C.border); roundedRect(pdf, x + 52, y - 1, 80, 6, 2);
  setFill(pdf, color); roundedRect(pdf, x + 52, y - 1, 80 * (count / total), 6, 2);
  setTxt(pdf, color); pdf.setFontSize(7.5); pdf.setFont("helvetica", "bold");
  pdf.text(`${count}`, x + 135, y + 3);
  setTxt(pdf, C.gray); pdf.setFontSize(6.5); pdf.setFont("helvetica", "normal");
  pdf.text(`${pct}%`, x + 150, y + 3);
};

// ── Department row ─────────────────────────────────────────────────────────
const drawDeptRow = (pdf: jsPDF, x: number, y: number, dept: string, risk: number, color: RGB) => {
  setTxt(pdf, C.grayLight); pdf.setFontSize(7.5); pdf.setFont("helvetica", "normal");
  pdf.text(dept, x, y + 3);
  setFill(pdf, C.border); roundedRect(pdf, x + 55, y - 1, 80, 6, 2);
  setFill(pdf, color); roundedRect(pdf, x + 55, y - 1, 80 * (risk / 60), 6, 2);
  setTxt(pdf, color); pdf.setFontSize(7.5); pdf.setFont("helvetica", "bold");
  pdf.text(`${risk}%`, x + 140, y + 3);
};

// ── Section header ─────────────────────────────────────────────────────────
const sectionHeader = (pdf: jsPDF, x: number, y: number, text: string) => {
  setTxt(pdf, C.gold); pdf.setFontSize(8); pdf.setFont("helvetica", "bold");
  pdf.text(text.toUpperCase(), x, y);
  setDraw(pdf, C.gold); pdf.setLineWidth(0.3);
  pdf.line(x, y + 2, x + 180, y + 2);
};

// ── Main export ─────────────────────────────────────────────────────────────
export async function exportBurnoutReport(opts?: { filename?: string }) {
  const filename = opts?.filename ?? `burnoutiq-report-${new Date().toISOString().slice(0, 10)}.pdf`;

  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pw = pdf.internal.pageSize.getWidth();   // 210
  const ph = pdf.internal.pageSize.getHeight();  // 297

  // ── PAGE 1: Cover ──────────────────────────────────────────────────────
  // Background
  setFill(pdf, C.bg); pdf.rect(0, 0, pw, ph, "F");

  // Gold top accent bar
  setFill(pdf, C.gold); pdf.rect(0, 0, pw, 2, "F");

  // Watermark dots (decorative)
  for (let i = 0; i < 8; i++) {
    setFill(pdf, [22, 20, 38] as RGB);
    pdf.circle(180 + Math.cos(i * 0.8) * 30, 130 + Math.sin(i * 0.8) * 30, 18, "F");
  }

  // Logo placeholder circle
  setFill(pdf, [20, 16, 6] as RGB);
  pdf.circle(30, 44, 10, "F");
  setDraw(pdf, C.gold); pdf.setLineWidth(0.5);
  pdf.circle(30, 44, 10, "S");
  setFill(pdf, C.gold); pdf.circle(30, 44, 3.5, "F");

  // Brand
  setTxt(pdf, C.white); pdf.setFontSize(22); pdf.setFont("helvetica", "bold");
  pdf.text("BurnoutIQ", 44, 42);
  setTxt(pdf, C.gold); pdf.setFontSize(8); pdf.setFont("helvetica", "normal");
  pdf.text("Enterprise Workforce Intelligence Platform", 44, 50);

  // Title block
  setTxt(pdf, C.white); pdf.setFontSize(28); pdf.setFont("helvetica", "bold");
  pdf.text("Workforce Burnout", 20, 110);
  pdf.text("Intelligence Report", 20, 124);
  setTxt(pdf, C.gold); pdf.setFontSize(12); pdf.setFont("helvetica", "normal");
  pdf.text("AI-Powered Predictive Analytics · Confidential", 20, 136);

  // Divider
  setDraw(pdf, C.gold); pdf.setLineWidth(0.3);
  pdf.line(20, 145, 190, 145);

  // Cover KPIs
  const coverKpis = [
    { l: "Total Employees", v: "1,247", c: C.white },
    { l: "High Risk", v: "89 (7.1%)", c: C.red },
    { l: "Health Score", v: "78 / 100", c: C.gold },
    { l: "Accuracy", v: "94%", c: C.blue },
  ];
  coverKpis.forEach((k, i) => {
    const col = 20 + (i % 2) * 95;
    const row = 155 + Math.floor(i / 2) * 24;
    setTxt(pdf, C.gray); pdf.setFontSize(7); pdf.setFont("helvetica", "normal");
    pdf.text(k.l.toUpperCase(), col, row);
    setTxt(pdf, k.c); pdf.setFontSize(14); pdf.setFont("helvetica", "bold");
    pdf.text(k.v, col, row + 9);
  });

  // Date + disclaimer footer
  setTxt(pdf, C.gray); pdf.setFontSize(7); pdf.setFont("helvetica", "normal");
  pdf.text(`Report generated: ${new Date().toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })}`, 20, 275);
  pdf.text("Prediction run: Dec 01, 2024 · 09:14 AM IST", 20, 281);
  setFill(pdf, C.gold); pdf.rect(0, ph - 2, pw, 2, "F");

  // ── PAGE 2: Analytics ────────────────────────────────────────────────────
  pdf.addPage();
  setFill(pdf, C.bg); pdf.rect(0, 0, pw, ph, "F");
  setFill(pdf, C.gold); pdf.rect(0, 0, pw, 1.5, "F");

  // Page header
  setTxt(pdf, C.white); pdf.setFontSize(14); pdf.setFont("helvetica", "bold");
  pdf.text("Executive KPI Dashboard", 20, 20);
  setTxt(pdf, C.gray); pdf.setFontSize(7); pdf.setFont("helvetica", "normal");
  pdf.text("Last updated: Dec 01, 2024  ·  1,247 employees analyzed  ·  CONFIDENTIAL", 20, 27);
  setDraw(pdf, C.border); pdf.setLineWidth(0.3);
  pdf.line(20, 30, 190, 30);

  // KPI grid (4 col)
  const kpiW = 40, kpiH = 38, kpiGap = 4;
  const kpiData = [
    { l: "Total Employees", v: "1,247", c: C.white, s: "Active workforce" },
    { l: "High Risk", v: "89", c: C.red, s: "7.1% of workforce" },
    { l: "Medium Risk", v: "203", c: C.amber, s: "16.3% of workforce" },
    { l: "Low Risk", v: "955", c: C.green, s: "76.6% of workforce" },
    { l: "Critical Risk", v: "14", c: C.darkRed, s: "Immediate action" },
    { l: "Health Score", v: "78/100", c: C.gold, s: "Good standing" },
    { l: "Accuracy", v: "94%", c: C.blue, s: "XGBoost ensemble" },
    { l: "Monthly Trend", v: "+12%", c: C.red, s: "Risk increase" },
  ];
  kpiData.forEach((k, i) => {
    const col = 20 + (i % 4) * (kpiW + kpiGap);
    const row = 36 + Math.floor(i / 4) * (kpiH + kpiGap);
    drawKpiCard(pdf, col, row, kpiW, kpiH, k.l, k.v, k.c, k.s);
  });

  // Risk distribution section
  let y = 128;
  sectionHeader(pdf, 20, y, "Risk Category Breakdown"); y += 10;

  const riskData = [
    { l: "Low Risk", count: 955, pct: 76.6, c: C.green },
    { l: "Medium Risk", count: 203, pct: 16.3, c: C.amber },
    { l: "High Risk", count: 89, pct: 7.1, c: C.red },
    { l: "Critical Risk", count: 14, pct: 1.1, c: C.darkRed },
  ];
  riskData.forEach((r) => {
    drawRiskBar(pdf, 20, y, r.l, r.count, r.pct, r.c, 1247);
    y += 11;
  });

  y += 6;
  sectionHeader(pdf, 20, y, "Department Risk Analysis"); y += 10;

  const deptData = [
    { d: "Operations", r: 42, c: C.red },
    { d: "Sales", r: 38, c: C.red },
    { d: "Support", r: 35, c: C.amber },
    { d: "Marketing", r: 31, c: C.amber },
    { d: "Product", r: 27, c: C.amber },
    { d: "Engineering", r: 22, c: C.green },
    { d: "Finance", r: 19, c: C.green },
    { d: "HR", r: 14, c: C.green },
  ];
  deptData.forEach((d) => {
    drawDeptRow(pdf, 20, y, d.d, d.r, d.c);
    y += 11;
  });

  // ── PAGE 3: Anonymized employee list + disclaimer ────────────────────────
  pdf.addPage();
  setFill(pdf, C.bg); pdf.rect(0, 0, pw, ph, "F");
  setFill(pdf, C.gold); pdf.rect(0, 0, pw, 1.5, "F");

  setTxt(pdf, C.white); pdf.setFontSize(14); pdf.setFont("helvetica", "bold");
  pdf.text("High-Risk Employee Summary", 20, 20);
  setTxt(pdf, C.gray); pdf.setFontSize(7); pdf.setFont("helvetica", "normal");
  pdf.text("Anonymized · Validate with HR before any employment decision  ·  CONFIDENTIAL", 20, 27);
  setDraw(pdf, C.border); pdf.setLineWidth(0.3);
  pdf.line(20, 30, 190, 30);

  // Table header
  y = 38;
  setFill(pdf, C.bgCard); roundedRect(pdf, 20, y, 170, 9, 2);
  setTxt(pdf, C.gold); pdf.setFontSize(6.5); pdf.setFont("helvetica", "bold");
  pdf.text("EMPLOYEE ID", 25, y + 6); pdf.text("DEPARTMENT", 75, y + 6);
  pdf.text("RISK SCORE", 120, y + 6); pdf.text("LEVEL", 155, y + 6);
  y += 13;

  const employees = [
    { id: "Redacted #4421", dept: "Operations", score: 91, risk: "Critical", c: C.red },
    { id: "Redacted #2187", dept: "Sales", score: 87, risk: "High", c: C.amber },
    { id: "Redacted #3302", dept: "Engineering", score: 84, risk: "High", c: C.amber },
    { id: "Redacted #1056", dept: "Support", score: 82, risk: "High", c: C.amber },
    { id: "Redacted #5510", dept: "Marketing", score: 79, risk: "High", c: C.amber },
    { id: "Redacted #0883", dept: "Finance", score: 74, risk: "Medium", c: C.blue },
    { id: "Redacted #7741", dept: "Product", score: 72, risk: "Medium", c: C.blue },
    { id: "Redacted #9120", dept: "HR", score: 68, risk: "Medium", c: C.blue },
    { id: "Redacted #3311", dept: "Operations", score: 67, risk: "Medium", c: C.blue },
    { id: "Redacted #6604", dept: "Sales", score: 66, risk: "Medium", c: C.blue },
  ];

  employees.forEach((e, i) => {
    if (i % 2 === 0) { setFill(pdf, C.bgCard); roundedRect(pdf, 20, y - 2, 170, 9, 1); }
    setTxt(pdf, C.grayLight); pdf.setFontSize(7); pdf.setFont("helvetica", "normal");
    pdf.text(e.id, 25, y + 4);
    pdf.text(e.dept, 75, y + 4);
    // score bar
    setFill(pdf, C.border); roundedRect(pdf, 120, y, 25, 4, 1);
    setFill(pdf, e.c); roundedRect(pdf, 120, y, 25 * (e.score / 100), 4, 1);
    setTxt(pdf, e.c); pdf.setFont("helvetica", "bold");
    pdf.text(`${e.score}`, 148, y + 4);
    // risk badge
    setFill(pdf, e.c); roundedRect(pdf, 155, y, 22, 5.5, 2);
    setTxt(pdf, C.bg); pdf.setFontSize(6); pdf.setFont("helvetica", "bold");
    pdf.text(e.risk.toUpperCase(), 157, y + 4);
    y += 10;
  });

  setTxt(pdf, C.gray); pdf.setFontSize(6.5); pdf.setFont("helvetica", "normal");
  pdf.text(`...and ${89 + 203 - 10} additional employees in the full report.`, 20, y + 4);

  // Disclaimer box
  y += 16;
  setFill(pdf, [18, 10, 4] as RGB); roundedRect(pdf, 20, y, 170, 32, 4);
  setDraw(pdf, C.amber); pdf.setLineWidth(0.4);
  pdf.roundedRect(20, y, 170, 32, 4, 4, "S");
  setTxt(pdf, C.amber); pdf.setFontSize(8); pdf.setFont("helvetica", "bold");
  pdf.text("! Clinical Disclaimer", 26, y + 8);
  setTxt(pdf, C.grayLight); pdf.setFontSize(6.5); pdf.setFont("helvetica", "normal");
  const disclaimer = "These predictions are AI-generated risk indicators based on proxy behavioral metrics only. They are NOT clinical\nburnout diagnoses. All outputs must be reviewed and validated by qualified HR professionals before any\nemployment decisions are made. Data is processed in compliance with GDPR and India IT Act 2000.";
  pdf.text(disclaimer, 26, y + 16);

  // Trend summary
  y += 40;
  sectionHeader(pdf, 20, y, "12-Month Trend Summary"); y += 12;
  const trendMonths = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const trendHigh = [52, 58, 61, 70, 68, 74, 78, 82, 85, 87, 89, 89];
  const maxH = 89;
  const chartX = 20, chartY = y, chartW = 170, chartH = 40;
  setFill(pdf, C.bgCard); roundedRect(pdf, chartX, chartY, chartW, chartH, 3);
  // Plot line
  trendMonths.forEach((m, i) => {
    const px = chartX + 10 + (i / 11) * (chartW - 20);
    const py = chartY + chartH - 6 - (trendHigh[i] / maxH) * (chartH - 12);
    if (i === 0) {
      setDraw(pdf, C.red); pdf.setLineWidth(0.8);
    }
    if (i > 0) {
      const prevX = chartX + 10 + ((i - 1) / 11) * (chartW - 20);
      const prevY = chartY + chartH - 6 - (trendHigh[i - 1] / maxH) * (chartH - 12);
      pdf.line(prevX, prevY, px, py);
    }
    setFill(pdf, C.red); pdf.circle(px, py, 0.8, "F");
    setTxt(pdf, C.gray); pdf.setFontSize(5.5); pdf.setFont("helvetica", "normal");
    pdf.text(m, px - 2, chartY + chartH - 1);
  });

  // Footer
  setTxt(pdf, C.gray); pdf.setFontSize(6); pdf.setFont("helvetica", "normal");
  pdf.text("BurnoutIQ · Enterprise Workforce Intelligence · Confidential · Page 3 of 3", 20, ph - 8);
  setFill(pdf, C.gold); pdf.rect(0, ph - 2, pw, 2, "F");

  // ── Save ─────────────────────────────────────────────────────────────────
  pdf.save(filename);
}
