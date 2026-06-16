import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { exportBurnoutReport } from "@/utils/exportReport";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line, Doughnut, Bar } from "react-chartjs-2";
import gsap from "gsap";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Tooltip, Legend, Filler);

// ── KPI data ───────────────────────────────────────────────────────────────
const kpis = [
  { label: "Total Employees", value: "1,247", sub: "Active workforce", color: "#E5E8EC", icon: "👥", trend: null },
  { label: "High Risk", value: "89", sub: "7.1% of workforce", color: "#EF4444", icon: "🔴", trend: "+3" },
  { label: "Medium Risk", value: "203", sub: "16.3% of workforce", color: "#F59E0B", icon: "🟠", trend: "+12" },
  { label: "Low Risk", value: "955", sub: "76.6% of workforce", color: "#10B981", icon: "🟢", trend: "-8" },
  { label: "Critical Risk", value: "14", sub: "1.1% — immediate action", color: "#7F1D1D", icon: "🚨", trend: "+2" },
  { label: "Health Score", value: "78", sub: "out of 100", color: "#D4AF37", icon: "💛", trend: null },
  { label: "Prediction Accuracy", value: "94%", sub: "Validated on test set", color: "#3B82F6", icon: "🎯", trend: null },
  { label: "Monthly Trend", value: "+12%", sub: "Burnout risk increase", color: "#EF4444", icon: "📈", trend: "↑" },
];

// ── Chart data ─────────────────────────────────────────────────────────────
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const trendData = {
  labels: months,
  datasets: [
    {
      label: "High Risk",
      data: [52, 58, 61, 70, 68, 74, 78, 82, 85, 87, 89, 89],
      borderColor: "#EF4444",
      backgroundColor: "rgba(239,68,68,0.07)",
      fill: true, tension: 0.4, pointRadius: 3, pointBackgroundColor: "#EF4444",
    },
    {
      label: "Medium Risk",
      data: [140, 155, 162, 175, 182, 188, 195, 199, 200, 202, 203, 203],
      borderColor: "#F59E0B",
      backgroundColor: "rgba(245,158,11,0.05)",
      fill: true, tension: 0.4, pointRadius: 3, pointBackgroundColor: "#F59E0B",
    },
    {
      label: "Low Risk",
      data: [1055, 1034, 1024, 1002, 997, 985, 974, 966, 962, 958, 955, 955],
      borderColor: "#10B981",
      backgroundColor: "rgba(16,185,129,0.05)",
      fill: true, tension: 0.4, pointRadius: 3, pointBackgroundColor: "#10B981",
    },
  ],
};

const riskDist = {
  labels: ["Low Risk", "Medium Risk", "High Risk", "Critical"],
  datasets: [{
    data: [955, 203, 89, 14],
    backgroundColor: ["rgba(16,185,129,0.85)", "rgba(245,158,11,0.85)", "rgba(239,68,68,0.85)", "rgba(127,29,29,0.85)"],
    borderColor: ["#10B981", "#F59E0B", "#EF4444", "#7F1D1D"],
    borderWidth: 1.5,
    hoverOffset: 8,
  }],
};

const deptData = {
  labels: ["Engineering", "Sales", "Marketing", "HR", "Finance", "Operations", "Product", "Support"],
  datasets: [
    {
      label: "Burnout Risk %",
      data: [22, 38, 31, 14, 19, 42, 27, 35],
      backgroundColor: [
        "rgba(16,185,129,0.7)", "rgba(239,68,68,0.75)", "rgba(245,158,11,0.7)",
        "rgba(16,185,129,0.6)", "rgba(16,185,129,0.65)", "rgba(239,68,68,0.8)",
        "rgba(245,158,11,0.65)", "rgba(245,158,11,0.72)",
      ],
      borderColor: ["#10B981", "#EF4444", "#F59E0B", "#10B981", "#10B981", "#EF4444", "#F59E0B", "#F59E0B"],
      borderWidth: 1.5,
      borderRadius: 6,
    },
  ],
};

// ── Chart options ──────────────────────────────────────────────────────────
const chartBase = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false }, tooltip: { backgroundColor: "#0f0f1a", borderColor: "rgba(212,175,55,0.2)", borderWidth: 1, titleColor: "#FDFBF7", bodyColor: "rgba(253,251,247,0.6)", padding: 12 } },
};

const lineOpts = {
  ...chartBase,
  scales: {
    x: { grid: { color: "rgba(255,255,255,0.04)" }, ticks: { color: "rgba(253,251,247,0.35)", font: { size: 11 } }, border: { color: "rgba(255,255,255,0.06)" } },
    y: { grid: { color: "rgba(255,255,255,0.04)" }, ticks: { color: "rgba(253,251,247,0.35)", font: { size: 11 } }, border: { color: "rgba(255,255,255,0.06)" } },
  },
  plugins: { ...chartBase.plugins, legend: { display: true, labels: { color: "rgba(253,251,247,0.5)", boxWidth: 10, font: { size: 11 } } } },
};

const barOpts = {
  ...chartBase,
  scales: {
    x: { grid: { display: false }, ticks: { color: "rgba(253,251,247,0.4)", font: { size: 10 } }, border: { color: "rgba(255,255,255,0.06)" } },
    y: { grid: { color: "rgba(255,255,255,0.04)" }, ticks: { color: "rgba(253,251,247,0.4)", font: { size: 10 }, callback: (v: number | string) => `${v}%` }, border: { color: "rgba(255,255,255,0.06)" }, max: 60 },
  },
};

const donutOpts = {
  ...chartBase,
  cutout: "72%",
  plugins: { ...chartBase.plugins, legend: { display: true, position: "bottom" as const, labels: { color: "rgba(253,251,247,0.5)", boxWidth: 10, padding: 14, font: { size: 11 } } } },
};

// ── Upload history ─────────────────────────────────────────────────────────
const uploads = [
  { name: "hrms_export_q4_2024.csv", date: "2024-12-01 09:14", rows: 1247, status: "Processed" },
  { name: "employee_data_nov.xlsx", date: "2024-11-03 14:32", rows: 1231, status: "Processed" },
  { name: "workforce_oct_backup.pdf", date: "2024-10-07 10:05", rows: 1198, status: "Manual Review" },
];

// ── Employee risk table ────────────────────────────────────────────────────
const employees = [
  { name: "Redacted #4421", dept: "Operations", score: 91, risk: "Critical", trend: "↑" },
  { name: "Redacted #2187", dept: "Sales", score: 87, risk: "High", trend: "↑" },
  { name: "Redacted #3302", dept: "Engineering", score: 84, risk: "High", trend: "→" },
  { name: "Redacted #1056", dept: "Support", score: 82, risk: "High", trend: "↑" },
  { name: "Redacted #5510", dept: "Marketing", score: 79, risk: "High", trend: "↓" },
  { name: "Redacted #0883", dept: "Finance", score: 74, risk: "Medium", trend: "→" },
  { name: "Redacted #7741", dept: "Product", score: 72, risk: "Medium", trend: "↑" },
  { name: "Redacted #9120", dept: "HR", score: 68, risk: "Medium", trend: "↓" },
];

const riskColor = (r: string) => r === "Critical" ? "#EF4444" : r === "High" ? "#F59E0B" : r === "Medium" ? "#3B82F6" : "#10B981";
const riskBg = (r: string) => r === "Critical" ? "rgba(239,68,68,0.1)" : r === "High" ? "rgba(245,158,11,0.1)" : r === "Medium" ? "rgba(59,130,246,0.1)" : "rgba(16,185,129,0.1)";

// ── Glass card ─────────────────────────────────────────────────────────────
function GlassCard({ children, className = "", style = {} }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <div
      className={`rounded-2xl ${className}`}
      style={{
        background: "rgba(12,10,18,0.7)",
        backdropFilter: "blur(16px)",
        border: "1px solid rgba(255,255,255,0.07)",
        boxShadow: "0 4px 32px rgba(0,0,0,0.35)",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const pageRef = useRef<HTMLDivElement>(null);
  const [uploadState, setUploadState] = useState<"idle" | "dragging" | "processing" | "done">("idle");
  const [progress, setProgress] = useState(0);
  const [activeTab, setActiveTab] = useState<"overview" | "upload">("overview");
  const [exporting, setExporting] = useState(false);
  const dragRef = useRef<HTMLDivElement>(null);

  const handleExport = async () => {
    setExporting(true);
    try {
      await exportBurnoutReport();
    } finally {
      setExporting(false);
    }
  };

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".dash-nav", { opacity: 0, y: -20, duration: 0.9, ease: "power3.out" });
      gsap.from(".kpi-card", { opacity: 0, y: 28, stagger: 0.07, duration: 0.75, delay: 0.3, ease: "power3.out" });
      gsap.from(".chart-card", { opacity: 0, y: 24, stagger: 0.1, duration: 0.8, delay: 0.7, ease: "power3.out" });
      gsap.from(".table-card", { opacity: 0, y: 20, duration: 0.8, delay: 1.0, ease: "power3.out" });
    }, pageRef);
    return () => ctx.revert();
  }, [activeTab]);

  const simulateUpload = () => {
    setUploadState("processing");
    setProgress(0);
    let p = 0;
    const iv = setInterval(() => {
      p += Math.random() * 18 + 5;
      if (p >= 100) { p = 100; clearInterval(iv); setTimeout(() => setUploadState("done"), 300); }
      setProgress(Math.min(p, 100));
    }, 200);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setUploadState("idle");
    simulateUpload();
  };

  return (
    <div
      ref={pageRef}
      className="min-h-screen"
      style={{ background: "linear-gradient(135deg, #060609 0%, #080812 50%, #06060a 100%)", color: "#FDFBF7", fontFamily: "Inter, sans-serif" }}
    >
      {/* ── Nav ── */}
      <nav className="dash-nav sticky top-0 z-50 flex items-center justify-between px-6 py-4 md:px-10"
        style={{ background: "rgba(6,6,9,0.82)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: "rgba(212,175,55,0.12)", border: "1px solid rgba(212,175,55,0.35)" }}>
              <div className="w-2.5 h-2.5 rounded-full animate-pulse"
                style={{ background: "#D4AF37", boxShadow: "0 0 6px #D4AF37" }} />
            </div>
            <span className="font-black text-base tracking-tight" style={{ color: "#FDFBF7", letterSpacing: "-0.02em" }}>BurnoutIQ</span>
          </div>
          <div className="hidden md:flex items-center gap-1">
            {["overview", "upload"].map((tab) => (
              <button key={tab} onClick={() => setActiveTab(tab as "overview" | "upload")}
                className="px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider capitalize transition-all duration-200"
                style={{
                  background: activeTab === tab ? "rgba(212,175,55,0.12)" : "transparent",
                  color: activeTab === tab ? "#D4AF37" : "rgba(253,251,247,0.35)",
                  border: activeTab === tab ? "1px solid rgba(212,175,55,0.25)" : "1px solid transparent",
                }}>
                {tab === "overview" ? "Intelligence Center" : "File Upload"}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium"
            style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)", color: "#10B981" }}>
            <div className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
            Live Intelligence
          </div>
          {/* Export PDF button */}
          <button
            data-testid="button-export-pdf"
            onClick={handleExport}
            disabled={exporting}
            className="hidden sm:flex items-center gap-2 text-xs font-bold px-3.5 py-1.5 rounded-full transition-all duration-200 hover:scale-105 disabled:opacity-60 disabled:cursor-not-allowed"
            style={{
              background: "linear-gradient(135deg, #D4AF37 0%, #ebd074 100%)",
              color: "#0a0a0a",
              boxShadow: "0 0 18px rgba(212,175,55,0.25)",
            }}>
            {exporting ? (
              <>
                <svg className="animate-spin" width="12" height="12" fill="none" viewBox="0 0 12 12">
                  <circle cx="6" cy="6" r="4.5" stroke="rgba(0,0,0,0.3)" strokeWidth="1.5"/>
                  <path d="M6 1.5a4.5 4.5 0 0 1 4.5 4.5" stroke="#0a0a0a" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
                Exporting…
              </>
            ) : (
              <>
                <svg width="12" height="12" fill="none" viewBox="0 0 12 12">
                  <path d="M6 1v7M3 6l3 3 3-3M2 10h8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Export PDF
              </>
            )}
          </button>
          <button
            data-testid="button-logout"
            onClick={() => setLocation("/")}
            className="text-xs font-medium px-3 py-1.5 rounded-full transition-colors"
            style={{ color: "rgba(253,251,247,0.3)", border: "1px solid rgba(255,255,255,0.08)" }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "rgba(253,251,247,0.7)")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(253,251,247,0.3)")}>
            Sign Out
          </button>
        </div>
      </nav>

      <div className="px-6 md:px-10 py-8 max-w-[1400px] mx-auto">

        {activeTab === "overview" ? (
          <>
            {/* ── Page header ── */}
            <div className="mb-8">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] mb-2" style={{ color: "rgba(212,175,55,0.6)" }}>
                Executive Intelligence Center
              </p>
              <h1 className="text-3xl font-black mb-1" style={{ letterSpacing: "-0.03em" }}>
                Workforce Intelligence
              </h1>
              <p className="text-sm" style={{ color: "rgba(253,251,247,0.32)" }}>
                Last prediction run: Dec 01, 2024 · 09:14 AM · 1,247 employees analyzed
              </p>
            </div>

            {/* ── KPI Grid ── */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              {kpis.map((k) => (
                <GlassCard key={k.label} className="kpi-card p-5 group cursor-default transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                  style={{ borderColor: `${k.color}18` }}>
                  <div className="flex items-start justify-between mb-3">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.18em]"
                      style={{ color: "rgba(253,251,247,0.3)" }}>{k.label}</span>
                    {k.trend && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md"
                        style={{
                          background: k.trend.startsWith("+") ? "rgba(239,68,68,0.12)" : "rgba(16,185,129,0.12)",
                          color: k.trend.startsWith("+") ? "#EF4444" : "#10B981",
                        }}>{k.trend}</span>
                    )}
                  </div>
                  <div className="text-3xl font-black mb-1" style={{ color: k.color, letterSpacing: "-0.04em" }}>{k.value}</div>
                  <div className="text-[11px]" style={{ color: "rgba(253,251,247,0.28)" }}>{k.sub}</div>
                  <div className="mt-3 h-0.5 rounded-full" style={{ background: `linear-gradient(to right, ${k.color}40, transparent)` }} />
                </GlassCard>
              ))}
            </div>

            {/* ── Charts row ── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
              {/* Trend line */}
              <GlassCard className="chart-card lg:col-span-2 p-6">
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h3 className="text-sm font-bold mb-0.5">Burnout Risk Trend</h3>
                    <p className="text-xs" style={{ color: "rgba(253,251,247,0.3)" }}>12-month risk category distribution</p>
                  </div>
                  <div className="flex gap-2">
                    {["High", "Medium", "Low"].map((l, i) => (
                      <div key={l} className="flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full" style={{ background: ["#EF4444", "#F59E0B", "#10B981"][i] }} />
                        <span className="text-[10px]" style={{ color: "rgba(253,251,247,0.35)" }}>{l}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div style={{ height: 220 }}>
                  <Line data={trendData} options={lineOpts} />
                </div>
              </GlassCard>

              {/* Donut */}
              <GlassCard className="chart-card p-6">
                <div className="mb-5">
                  <h3 className="text-sm font-bold mb-0.5">Risk Distribution</h3>
                  <p className="text-xs" style={{ color: "rgba(253,251,247,0.3)" }}>Current workforce breakdown</p>
                </div>
                <div style={{ height: 220 }}>
                  <Doughnut data={riskDist} options={donutOpts} />
                </div>
              </GlassCard>
            </div>

            {/* ── Dept bar + table row ── */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 mb-4">
              {/* Dept bar */}
              <GlassCard className="chart-card lg:col-span-2 p-6">
                <div className="mb-5">
                  <h3 className="text-sm font-bold mb-0.5">Department Risk</h3>
                  <p className="text-xs" style={{ color: "rgba(253,251,247,0.3)" }}>Burnout risk % by department</p>
                </div>
                <div style={{ height: 240 }}>
                  <Bar data={deptData} options={barOpts} />
                </div>
              </GlassCard>

              {/* Employee risk table */}
              <GlassCard className="table-card lg:col-span-3 p-6">
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h3 className="text-sm font-bold mb-0.5">High-Risk Employees</h3>
                    <p className="text-xs" style={{ color: "rgba(253,251,247,0.3)" }}>Anonymized — validate with HR before action</p>
                  </div>
                  <div className="px-2.5 py-1 rounded-lg text-[10px] font-bold"
                    style={{ background: "rgba(239,68,68,0.1)", color: "#EF4444", border: "1px solid rgba(239,68,68,0.2)" }}>
                    103 flagged
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                        {["Employee", "Department", "Risk Score", "Level", "Trend"].map((h) => (
                          <th key={h} className="text-left pb-3 font-semibold uppercase tracking-[0.12em]"
                            style={{ color: "rgba(253,251,247,0.25)", fontSize: "10px" }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {employees.map((e, i) => (
                        <tr key={i} className="transition-colors" style={{ borderBottom: "1px solid rgba(255,255,255,0.035)" }}
                          onMouseEnter={(el) => (el.currentTarget.style.background = "rgba(255,255,255,0.025)")}
                          onMouseLeave={(el) => (el.currentTarget.style.background = "transparent")}>
                          <td className="py-3 font-medium" style={{ color: "rgba(253,251,247,0.8)" }}>{e.name}</td>
                          <td className="py-3" style={{ color: "rgba(253,251,247,0.4)" }}>{e.dept}</td>
                          <td className="py-3">
                            <div className="flex items-center gap-2">
                              <div className="h-1.5 rounded-full w-16 overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
                                <div className="h-full rounded-full transition-all" style={{ width: `${e.score}%`, background: riskColor(e.risk) }} />
                              </div>
                              <span className="font-bold" style={{ color: riskColor(e.risk) }}>{e.score}</span>
                            </div>
                          </td>
                          <td className="py-3">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold"
                              style={{ background: riskBg(e.risk), color: riskColor(e.risk), border: `1px solid ${riskColor(e.risk)}30` }}>
                              {e.risk}
                            </span>
                          </td>
                          <td className="py-3 font-bold text-sm"
                            style={{ color: e.trend === "↑" ? "#EF4444" : e.trend === "↓" ? "#10B981" : "rgba(253,251,247,0.3)" }}>
                            {e.trend}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </GlassCard>
            </div>

            {/* ── Disclaimer ── */}
            <GlassCard className="p-4 mb-4" style={{ border: "1px solid rgba(212,175,55,0.1)" }}>
              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                  style={{ background: "rgba(212,175,55,0.1)", border: "1px solid rgba(212,175,55,0.3)" }}>
                  <span style={{ color: "#D4AF37", fontSize: "10px", fontWeight: 800 }}>!</span>
                </div>
                <p className="text-xs leading-relaxed" style={{ color: "rgba(253,251,247,0.4)" }}>
                  <strong style={{ color: "rgba(212,175,55,0.7)" }}>Clinical Disclaimer:</strong> These predictions are AI-generated risk indicators based on proxy behavioral metrics only. They are NOT clinical burnout diagnoses. All outputs must be reviewed and validated by qualified HR professionals before any employment decisions are made. Data processed in compliance with GDPR and India IT Act 2000.
                </p>
              </div>
            </GlassCard>
          </>
        ) : (
          /* ── Upload Tab ── */
          <>
            <div className="mb-8">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] mb-2" style={{ color: "rgba(212,175,55,0.6)" }}>
                File Upload Center
              </p>
              <h1 className="text-3xl font-black mb-1" style={{ letterSpacing: "-0.03em" }}>Upload HRMS Data</h1>
              <p className="text-sm" style={{ color: "rgba(253,251,247,0.32)" }}>
                Supports CSV (recommended), XLSX (recommended), PDF (experimental)
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Drop zone */}
              <div className="lg:col-span-2">
                <GlassCard className="p-6 mb-4">
                  <div
                    ref={dragRef}
                    data-testid="upload-dropzone"
                    onDragOver={(e) => { e.preventDefault(); setUploadState("dragging"); }}
                    onDragLeave={() => setUploadState("idle")}
                    onDrop={handleDrop}
                    className="rounded-xl border-2 border-dashed transition-all duration-300 flex flex-col items-center justify-center cursor-pointer"
                    style={{
                      height: 260,
                      borderColor: uploadState === "dragging" ? "rgba(212,175,55,0.6)" : "rgba(212,175,55,0.2)",
                      background: uploadState === "dragging" ? "rgba(212,175,55,0.04)" : "rgba(255,255,255,0.015)",
                    }}
                    onClick={() => uploadState === "idle" && simulateUpload()}
                  >
                    {uploadState === "idle" && (
                      <>
                        <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
                          style={{ background: "rgba(212,175,55,0.08)", border: "1px solid rgba(212,175,55,0.2)" }}>
                          <svg width="24" height="24" fill="none" viewBox="0 0 24 24">
                            <path d="M12 16V8M8 12l4-4 4 4" stroke="#D4AF37" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                            <path d="M4 16.5A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5" stroke="#D4AF37" strokeWidth="1.8" strokeLinecap="round"/>
                          </svg>
                        </div>
                        <p className="font-bold mb-1" style={{ color: "rgba(253,251,247,0.8)" }}>Drop your HRMS export here</p>
                        <p className="text-sm" style={{ color: "rgba(253,251,247,0.3)" }}>or click to upload · CSV, XLSX, PDF</p>
                        <div className="flex items-center gap-2 mt-4">
                          {["CSV", "XLSX", "PDF"].map((f) => (
                            <span key={f} className="px-2.5 py-0.5 rounded-full text-[10px] font-bold"
                              style={{ background: "rgba(212,175,55,0.08)", border: "1px solid rgba(212,175,55,0.15)", color: "rgba(212,175,55,0.6)" }}>
                              {f}
                            </span>
                          ))}
                        </div>
                      </>
                    )}
                    {uploadState === "dragging" && (
                      <div className="text-center">
                        <div className="text-4xl mb-3">📂</div>
                        <p className="font-bold" style={{ color: "#D4AF37" }}>Release to upload</p>
                      </div>
                    )}
                    {uploadState === "processing" && (
                      <div className="w-full px-8 text-center">
                        <div className="w-12 h-12 rounded-full border-2 border-[#D4AF37] border-t-transparent animate-spin mx-auto mb-4" />
                        <p className="font-bold mb-3" style={{ color: "rgba(253,251,247,0.8)" }}>Processing file…</p>
                        <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
                          <div className="h-full rounded-full transition-all duration-200"
                            style={{ width: `${progress}%`, background: "linear-gradient(90deg, #D4AF37, #f0d878)" }} />
                        </div>
                        <p className="text-xs mt-2 font-semibold" style={{ color: "rgba(212,175,55,0.6)" }}>{Math.round(progress)}%</p>
                      </div>
                    )}
                    {uploadState === "done" && (
                      <div className="text-center">
                        <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4"
                          style={{ background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.3)" }}>
                          <svg width="22" height="22" fill="none" viewBox="0 0 22 22">
                            <path d="M5 11l4 4 8-8" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        </div>
                        <p className="font-bold mb-1" style={{ color: "#10B981" }}>Analysis complete</p>
                        <p className="text-sm" style={{ color: "rgba(253,251,247,0.35)" }}>1,247 employees · 89 high risk · 94% accuracy</p>
                        <button onClick={() => { setUploadState("idle"); setActiveTab("overview"); }}
                          className="mt-4 px-5 py-2 rounded-full text-xs font-bold transition-all hover:scale-105"
                          style={{ background: "rgba(212,175,55,0.12)", color: "#D4AF37", border: "1px solid rgba(212,175,55,0.25)" }}>
                          View Results
                        </button>
                      </div>
                    )}
                  </div>
                </GlassCard>

                {/* Upload history */}
                <GlassCard className="p-6">
                  <h3 className="text-sm font-bold mb-4">Upload History</h3>
                  <div className="space-y-3">
                    {uploads.map((u) => (
                      <div key={u.name} className="flex items-center justify-between py-3 px-4 rounded-xl transition-colors"
                        style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.05)" }}>
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                            style={{ background: "rgba(212,175,55,0.08)", border: "1px solid rgba(212,175,55,0.15)" }}>
                            <svg width="14" height="14" fill="none" viewBox="0 0 14 14">
                              <path d="M2 2h8l2 2v8a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V2Z" stroke="#D4AF37" strokeWidth="1.2"/>
                              <path d="M8 2v3h4" stroke="#D4AF37" strokeWidth="1.2"/>
                            </svg>
                          </div>
                          <div>
                            <p className="text-xs font-semibold" style={{ color: "rgba(253,251,247,0.75)" }}>{u.name}</p>
                            <p className="text-[10px]" style={{ color: "rgba(253,251,247,0.3)" }}>{u.date} · {u.rows.toLocaleString()} rows</p>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold px-2.5 py-1 rounded-full"
                          style={{
                            background: u.status === "Processed" ? "rgba(16,185,129,0.1)" : "rgba(245,158,11,0.1)",
                            color: u.status === "Processed" ? "#10B981" : "#F59E0B",
                            border: `1px solid ${u.status === "Processed" ? "rgba(16,185,129,0.25)" : "rgba(245,158,11,0.25)"}`,
                          }}>{u.status}</span>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              </div>

              {/* Sidebar info */}
              <div className="space-y-4">
                <GlassCard className="p-5">
                  <h4 className="text-xs font-bold uppercase tracking-[0.15em] mb-4" style={{ color: "rgba(212,175,55,0.7)" }}>
                    Schema Requirements
                  </h4>
                  <div className="space-y-2.5">
                    {[
                      { col: "employee_id", req: true },
                      { col: "department", req: true },
                      { col: "overtime_hours", req: true },
                      { col: "attendance_rate", req: true },
                      { col: "leave_days_used", req: false },
                      { col: "performance_score", req: false },
                      { col: "engagement_score", req: false },
                    ].map((c) => (
                      <div key={c.col} className="flex items-center justify-between">
                        <code className="text-[11px]" style={{ color: "rgba(253,251,247,0.5)", fontFamily: "monospace" }}>{c.col}</code>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md"
                          style={{ background: c.req ? "rgba(239,68,68,0.1)" : "rgba(16,185,129,0.1)", color: c.req ? "#EF4444" : "#10B981" }}>
                          {c.req ? "Required" : "Optional"}
                        </span>
                      </div>
                    ))}
                  </div>
                </GlassCard>

                <GlassCard className="p-5" style={{ border: "1px solid rgba(59,130,246,0.12)" }}>
                  <h4 className="text-xs font-bold uppercase tracking-[0.15em] mb-3" style={{ color: "rgba(59,130,246,0.7)" }}>
                    Processing Pipeline
                  </h4>
                  <div className="space-y-3">
                    {[
                      "Schema validation",
                      "Deduplication",
                      "Normalization",
                      "Feature extraction",
                      "XGBoost inference",
                      "Risk scoring",
                    ].map((step, i) => (
                      <div key={step} className="flex items-center gap-2.5">
                        <div className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 text-[8px] font-black"
                          style={{ background: "rgba(59,130,246,0.12)", color: "#3B82F6", border: "1px solid rgba(59,130,246,0.2)" }}>
                          {i + 1}
                        </div>
                        <span className="text-xs" style={{ color: "rgba(253,251,247,0.45)" }}>{step}</span>
                      </div>
                    ))}
                  </div>
                </GlassCard>

                <GlassCard className="p-5" style={{ border: "1px solid rgba(239,68,68,0.1)" }}>
                  <div className="flex items-start gap-2.5">
                    <span style={{ color: "#F59E0B", fontSize: "14px" }}>⚠</span>
                    <div>
                      <p className="text-[11px] font-bold mb-1" style={{ color: "rgba(245,158,11,0.9)" }}>PDF Upload — Experimental</p>
                      <p className="text-[11px] leading-relaxed" style={{ color: "rgba(253,251,247,0.3)" }}>
                        PDF extraction may require manual correction. Use CSV or XLSX for best results.
                      </p>
                    </div>
                  </div>
                </GlassCard>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
