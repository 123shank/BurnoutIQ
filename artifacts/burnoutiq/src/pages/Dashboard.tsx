import { useEffect, useRef, useState, useCallback } from "react";
import { useLocation } from "wouter";
import { exportBurnoutReport } from "@/utils/exportReport";
import { exportBurnoutExcel } from "@/utils/exportExcel";
import { logout, getUser } from "@/utils/auth";
import NotificationCenter from "@/components/dashboard/NotificationCenter";
import EmployeeModal from "@/components/dashboard/EmployeeModal";
import HeatmapCard from "@/components/dashboard/HeatmapCard";
import SettingsPanel from "@/components/dashboard/SettingsPanel";
import WhatIfSimulator from "@/components/dashboard/WhatIfSimulator";
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Tooltip, Legend, Filler,
} from "chart.js";
import { Line, Doughnut, Bar } from "react-chartjs-2";
import gsap from "gsap";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Tooltip, Legend, Filler);

// ── Types ──────────────────────────────────────────────────────────────────
interface Employee { name: string; dept: string; score: number; risk: string; trend: string; }
type Tab = "overview" | "upload" | "simulator" | "settings";

// ── KPI data ───────────────────────────────────────────────────────────────
const kpis = [
  { label: "Total Employees", numVal: 1247, display: "1,247", sub: "Active workforce", color: "#E5E8EC", trend: null },
  { label: "High Risk", numVal: 89, display: "89", sub: "7.1% of workforce", color: "#EF4444", trend: "+3" },
  { label: "Medium Risk", numVal: 203, display: "203", sub: "16.3% of workforce", color: "#F59E0B", trend: "+12" },
  { label: "Low Risk", numVal: 955, display: "955", sub: "76.6% of workforce", color: "#10B981", trend: "-8" },
  { label: "Critical Risk", numVal: 14, display: "14", sub: "1.1% — immediate action", color: "#EF4444", trend: "+2" },
  { label: "Health Score", numVal: 78, display: "78 / 100", sub: "Good standing", color: "#D4AF37", trend: null },
  { label: "Accuracy", numVal: 94, display: "94%", sub: "XGBoost ensemble", color: "#3B82F6", trend: null },
  { label: "Monthly Trend", numVal: 12, display: "+12%", sub: "Burnout risk vs last month", color: "#EF4444", trend: "↑" },
];

// ── Chart data ─────────────────────────────────────────────────────────────
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const trendData = {
  labels: months,
  datasets: [
    { label: "High Risk", data: [52, 58, 61, 70, 68, 74, 78, 82, 85, 87, 89, 89], borderColor: "#EF4444", backgroundColor: "rgba(239,68,68,0.07)", fill: true, tension: 0.4, pointRadius: 3, pointBackgroundColor: "#EF4444" },
    { label: "Medium Risk", data: [140, 155, 162, 175, 182, 188, 195, 199, 200, 202, 203, 203], borderColor: "#F59E0B", backgroundColor: "rgba(245,158,11,0.05)", fill: true, tension: 0.4, pointRadius: 3, pointBackgroundColor: "#F59E0B" },
    { label: "Low Risk", data: [1055, 1034, 1024, 1002, 997, 985, 974, 966, 962, 958, 955, 955], borderColor: "#10B981", backgroundColor: "rgba(16,185,129,0.05)", fill: true, tension: 0.4, pointRadius: 3, pointBackgroundColor: "#10B981" },
  ],
};
const riskDist = {
  labels: ["Low Risk", "Medium Risk", "High Risk", "Critical"],
  datasets: [{ data: [955, 203, 89, 14], backgroundColor: ["rgba(16,185,129,0.85)", "rgba(245,158,11,0.85)", "rgba(239,68,68,0.85)", "rgba(127,29,29,0.85)"], borderColor: ["#10B981", "#F59E0B", "#EF4444", "#7F1D1D"], borderWidth: 1.5, hoverOffset: 8 }],
};
const deptChart = {
  labels: ["Engineering", "Sales", "Marketing", "HR", "Finance", "Operations", "Product", "Support"],
  datasets: [{ label: "Burnout Risk %", data: [22, 38, 31, 14, 19, 42, 27, 35], backgroundColor: ["rgba(16,185,129,0.7)", "rgba(239,68,68,0.75)", "rgba(245,158,11,0.7)", "rgba(16,185,129,0.6)", "rgba(16,185,129,0.65)", "rgba(239,68,68,0.8)", "rgba(245,158,11,0.65)", "rgba(245,158,11,0.72)"], borderColor: ["#10B981", "#EF4444", "#F59E0B", "#10B981", "#10B981", "#EF4444", "#F59E0B", "#F59E0B"], borderWidth: 1.5, borderRadius: 6 }],
};

const chartBase = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { backgroundColor: "#0f0f1a", borderColor: "rgba(212,175,55,0.2)", borderWidth: 1, titleColor: "#FDFBF7", bodyColor: "rgba(253,251,247,0.6)", padding: 12 } } };
const lineOpts = { ...chartBase, scales: { x: { grid: { color: "rgba(255,255,255,0.04)" }, ticks: { color: "rgba(253,251,247,0.35)", font: { size: 11 } }, border: { color: "rgba(255,255,255,0.06)" } }, y: { grid: { color: "rgba(255,255,255,0.04)" }, ticks: { color: "rgba(253,251,247,0.35)", font: { size: 11 } }, border: { color: "rgba(255,255,255,0.06)" } } }, plugins: { ...chartBase.plugins, legend: { display: true, labels: { color: "rgba(253,251,247,0.5)", boxWidth: 10, font: { size: 11 } } } } };
const barOpts = { ...chartBase, scales: { x: { grid: { display: false }, ticks: { color: "rgba(253,251,247,0.4)", font: { size: 10 } }, border: { color: "rgba(255,255,255,0.06)" } }, y: { grid: { color: "rgba(255,255,255,0.04)" }, ticks: { color: "rgba(253,251,247,0.4)", font: { size: 10 }, callback: (v: number | string) => `${v}%` }, border: { color: "rgba(255,255,255,0.06)" }, max: 60 } } };
const donutOpts = { ...chartBase, cutout: "72%", plugins: { ...chartBase.plugins, legend: { display: true, position: "bottom" as const, labels: { color: "rgba(253,251,247,0.5)", boxWidth: 10, padding: 14, font: { size: 11 } } } } };

// ── Employee data ──────────────────────────────────────────────────────────
const employees: Employee[] = [
  { name: "Redacted #4421", dept: "Operations", score: 91, risk: "Critical", trend: "↑" },
  { name: "Redacted #2187", dept: "Sales", score: 87, risk: "High", trend: "↑" },
  { name: "Redacted #3302", dept: "Engineering", score: 84, risk: "High", trend: "→" },
  { name: "Redacted #1056", dept: "Support", score: 82, risk: "High", trend: "↑" },
  { name: "Redacted #5510", dept: "Marketing", score: 79, risk: "High", trend: "↓" },
  { name: "Redacted #0883", dept: "Finance", score: 74, risk: "Medium", trend: "→" },
  { name: "Redacted #7741", dept: "Product", score: 72, risk: "Medium", trend: "↑" },
  { name: "Redacted #9120", dept: "HR", score: 68, risk: "Medium", trend: "↓" },
];
const uploads = [
  { name: "hrms_export_q4_2024.csv", date: "2024-12-01 09:14", rows: 1247, status: "Processed" },
  { name: "employee_data_nov.xlsx", date: "2024-11-03 14:32", rows: 1231, status: "Processed" },
  { name: "workforce_oct_backup.pdf", date: "2024-10-07 10:05", rows: 1198, status: "Manual Review" },
];

const riskColor = (r: string) => r === "Critical" ? "#EF4444" : r === "High" ? "#F59E0B" : r === "Medium" ? "#3B82F6" : "#10B981";
const riskBg = (r: string) => r === "Critical" ? "rgba(239,68,68,0.1)" : r === "High" ? "rgba(245,158,11,0.1)" : r === "Medium" ? "rgba(59,130,246,0.1)" : "rgba(16,185,129,0.1)";

// ── Animated Counter ───────────────────────────────────────────────────────
function AnimatedNumber({ target, duration = 1400 }: { target: number; duration?: number }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let start: number | null = null;
    const step = (ts: number) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(ease * target));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration]);
  return <>{val.toLocaleString()}</>;
}

// ── Glass card ─────────────────────────────────────────────────────────────
function GlassCard({ children, className = "", style = {} }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <div className={`rounded-2xl ${className}`} style={{ background: "rgba(12,10,18,0.7)", backdropFilter: "blur(16px)", border: "1px solid rgba(255,255,255,0.07)", boxShadow: "0 4px 32px rgba(0,0,0,0.35)", ...style }}>
      {children}
    </div>
  );
}

// ── Export dropdown ────────────────────────────────────────────────────────
function ExportMenu() {
  const [open, setOpen] = useState(false);
  const [loadingPdf, setLoadingPdf] = useState(false);
  const [loadingXlsx, setLoadingXlsx] = useState(false);

  return (
    <div className="relative">
      <button
        data-testid="button-export-menu"
        onClick={() => setOpen((o) => !o)}
        className="hidden sm:flex items-center gap-2 text-xs font-bold px-3.5 py-1.5 rounded-full transition-all duration-200 hover:scale-105"
        style={{ background: "linear-gradient(135deg, #D4AF37 0%, #ebd074 100%)", color: "#0a0a0a", boxShadow: "0 0 18px rgba(212,175,55,0.25)" }}>
        <svg width="12" height="12" fill="none" viewBox="0 0 12 12"><path d="M6 1v7M3 6l3 3 3-3M2 10h8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
        Export
        <svg width="10" height="10" fill="none" viewBox="0 0 10 10"><path d="M2.5 4l2.5 3 2.5-3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg>
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-2 z-50 rounded-2xl overflow-hidden w-44"
            style={{ background: "rgba(10,8,16,0.97)", border: "1px solid rgba(255,255,255,0.1)", boxShadow: "0 16px 40px rgba(0,0,0,0.5)", backdropFilter: "blur(20px)" }}>
            <button onClick={async () => { setLoadingPdf(true); setOpen(false); await exportBurnoutReport(); setLoadingPdf(false); }}
              disabled={loadingPdf}
              className="w-full flex items-center gap-3 px-4 py-3 text-xs font-semibold transition-colors text-left"
              style={{ color: "rgba(253,251,247,0.75)", borderBottom: "1px solid rgba(255,255,255,0.06)" }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(212,175,55,0.08)")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
              <svg width="14" height="14" fill="none" viewBox="0 0 14 14"><path d="M2 2h6l2 2v8H2V2Z" stroke="#EF4444" strokeWidth="1.2"/><path d="M5 7h4M5 9h2" stroke="#EF4444" strokeWidth="1.2" strokeLinecap="round"/></svg>
              {loadingPdf ? "Generating…" : "Export as PDF"}
            </button>
            <button onClick={() => { exportBurnoutExcel(); setOpen(false); }}
              disabled={loadingXlsx}
              className="w-full flex items-center gap-3 px-4 py-3 text-xs font-semibold transition-colors text-left"
              style={{ color: "rgba(253,251,247,0.75)" }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(16,185,129,0.08)")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
              <svg width="14" height="14" fill="none" viewBox="0 0 14 14"><path d="M2 2h6l2 2v8H2V2Z" stroke="#10B981" strokeWidth="1.2"/><path d="M4 6l2 4 2-4" stroke="#10B981" strokeWidth="1.2" strokeLinecap="round"/></svg>
              {loadingXlsx ? "Generating…" : "Export as Excel"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// ── Main Dashboard ─────────────────────────────────────────────────────────
export default function Dashboard() {
  const [, setLocation] = useLocation();
  const pageRef = useRef<HTMLDivElement>(null);
  const [uploadState, setUploadState] = useState<"idle" | "dragging" | "processing" | "done">("idle");
  const [progress, setProgress] = useState(0);
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [notifOpen, setNotifOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const dragRef = useRef<HTMLDivElement>(null);
  const user = getUser();

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".dash-nav", { opacity: 0, y: -20, duration: 0.9, ease: "power3.out" });
      gsap.from(".kpi-card", { opacity: 0, y: 28, stagger: 0.07, duration: 0.75, delay: 0.3, ease: "power3.out" });
      gsap.from(".chart-card", { opacity: 0, y: 24, stagger: 0.1, duration: 0.8, delay: 0.7, ease: "power3.out" });
      gsap.from(".table-card", { opacity: 0, y: 20, duration: 0.8, delay: 1.0, ease: "power3.out" });
    }, pageRef);
    return () => ctx.revert();
  }, [activeTab]);

  const simulateUpload = useCallback(() => {
    setUploadState("processing"); setProgress(0);
    let p = 0;
    const iv = setInterval(() => {
      p += Math.random() * 18 + 5;
      if (p >= 100) { p = 100; clearInterval(iv); setTimeout(() => setUploadState("done"), 300); }
      setProgress(Math.min(p, 100));
    }, 200);
  }, []);

  const handleSignOut = () => { logout(); setLocation("/"); };

  const tabs: { key: Tab; label: string }[] = [
    { key: "overview", label: "Intelligence Center" },
    { key: "upload", label: "File Upload" },
    { key: "simulator", label: "What-If Simulator" },
    { key: "settings", label: "Settings" },
  ];

  return (
    <div ref={pageRef} className="min-h-screen" style={{ background: "linear-gradient(135deg, #060609 0%, #080812 50%, #06060a 100%)", color: "#FDFBF7", fontFamily: "Inter, sans-serif" }}>

      {/* ── Modals ── */}
      <EmployeeModal employee={selectedEmployee} onClose={() => setSelectedEmployee(null)} />
      <NotificationCenter open={notifOpen} onClose={() => setNotifOpen(false)} />

      {/* ── Nav ── */}
      <nav className="dash-nav sticky top-0 z-50 flex items-center justify-between px-6 py-3.5 md:px-10"
        style={{ background: "rgba(6,6,9,0.88)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "rgba(212,175,55,0.12)", border: "1px solid rgba(212,175,55,0.35)" }}>
              <div className="w-2.5 h-2.5 rounded-full animate-pulse" style={{ background: "#D4AF37", boxShadow: "0 0 6px #D4AF37" }} />
            </div>
            <div>
              <div className="font-black text-sm leading-tight" style={{ color: "#FDFBF7", letterSpacing: "-0.02em" }}>BurnoutIQ</div>
              {user && <div className="text-[9px] font-medium leading-tight" style={{ color: "rgba(212,175,55,0.5)" }}>{user.email}</div>}
            </div>
          </div>
          <div className="hidden md:flex items-center gap-1">
            {tabs.map((t) => (
              <button key={t.key} onClick={() => setActiveTab(t.key)}
                className="px-3.5 py-1.5 rounded-full text-[11px] font-semibold uppercase tracking-wider transition-all duration-200"
                style={{ background: activeTab === t.key ? "rgba(212,175,55,0.12)" : "transparent", color: activeTab === t.key ? "#D4AF37" : "rgba(253,251,247,0.35)", border: activeTab === t.key ? "1px solid rgba(212,175,55,0.25)" : "1px solid transparent" }}>
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium"
            style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)", color: "#10B981" }}>
            <div className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" /> Live
          </div>

          {/* Notification bell */}
          <button data-testid="button-notifications" onClick={() => setNotifOpen((o) => !o)}
            className="relative w-8 h-8 rounded-full flex items-center justify-center transition-colors"
            style={{ background: notifOpen ? "rgba(212,175,55,0.12)" : "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(212,175,55,0.1)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = notifOpen ? "rgba(212,175,55,0.12)" : "rgba(255,255,255,0.05)")}>
            <svg width="14" height="14" fill="none" viewBox="0 0 14 14">
              <path d="M7 1a4 4 0 0 1 4 4v3l1 1H2l1-1V5a4 4 0 0 1 4-4ZM5.5 11.5a1.5 1.5 0 0 0 3 0" stroke="rgba(253,251,247,0.6)" strokeWidth="1.2" strokeLinecap="round"/>
            </svg>
            <div className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full flex items-center justify-center text-[7px] font-black"
              style={{ background: "#EF4444", color: "#fff" }}>3</div>
          </button>

          <ExportMenu />

          <button data-testid="button-logout" onClick={handleSignOut}
            className="text-[11px] font-medium px-3 py-1.5 rounded-full transition-colors"
            style={{ color: "rgba(253,251,247,0.3)", border: "1px solid rgba(255,255,255,0.08)" }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "rgba(253,251,247,0.7)")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(253,251,247,0.3)")}>
            Sign Out
          </button>
        </div>
      </nav>

      {/* Mobile bottom tab bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 flex"
        style={{ background: "rgba(6,6,9,0.95)", backdropFilter: "blur(20px)", borderTop: "1px solid rgba(255,255,255,0.07)" }}>
        {tabs.map((t) => {
          const icons: Record<string, React.ReactNode> = {
            overview: <svg width="18" height="18" fill="none" viewBox="0 0 18 18"><rect x="1" y="1" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.4"/><rect x="10" y="1" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.4"/><rect x="1" y="10" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.4"/><rect x="10" y="10" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.4"/></svg>,
            upload: <svg width="18" height="18" fill="none" viewBox="0 0 18 18"><path d="M9 12V4M6 7l3-3 3 3M3 13.5A2.5 2.5 0 0 0 5.5 16h7a2.5 2.5 0 0 0 2.5-2.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>,
            simulator: <svg width="18" height="18" fill="none" viewBox="0 0 18 18"><path d="M2 14l4-5 3 3 3-6 4 8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>,
            settings: <svg width="18" height="18" fill="none" viewBox="0 0 18 18"><circle cx="9" cy="9" r="2.5" stroke="currentColor" strokeWidth="1.4"/><path d="M9 1v2M9 15v2M1 9h2M15 9h2M3.22 3.22l1.42 1.42M13.36 13.36l1.42 1.42M14.78 3.22l-1.42 1.42M4.64 13.36l-1.42 1.42" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>,
          };
          return (
            <button key={t.key} onClick={() => setActiveTab(t.key)}
              className="flex-1 flex flex-col items-center justify-center py-3 gap-1 transition-colors"
              style={{ color: activeTab === t.key ? "#D4AF37" : "rgba(253,251,247,0.3)" }}>
              {icons[t.key]}
              <span className="text-[9px] font-semibold uppercase tracking-wider">{t.label.split(" ")[0]}</span>
            </button>
          );
        })}
      </div>

      <div className="px-6 md:px-10 py-8 pb-24 md:pb-8 max-w-[1400px] mx-auto">

        {/* ══ OVERVIEW TAB ═══════════════════════════════════════════════ */}
        {activeTab === "overview" && (
          <>
            <div className="mb-8">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] mb-2" style={{ color: "rgba(212,175,55,0.6)" }}>Executive Intelligence Center</p>
              <h1 className="text-3xl font-black mb-1" style={{ letterSpacing: "-0.03em" }}>Workforce Intelligence</h1>
              <p className="text-sm" style={{ color: "rgba(253,251,247,0.32)" }}>Last prediction run: Dec 01, 2024 · 09:14 AM · 1,247 employees analyzed</p>
            </div>

            {/* KPI Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              {kpis.map((k) => (
                <GlassCard key={k.label} className="kpi-card p-5 group cursor-default transition-all duration-300 hover:-translate-y-1"
                  style={{ borderColor: `${k.color}18` }}>
                  <div className="flex items-start justify-between mb-3">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.18em]" style={{ color: "rgba(253,251,247,0.3)" }}>{k.label}</span>
                    {k.trend && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md"
                        style={{ background: (k.trend.startsWith("+") || k.trend === "↑") ? "rgba(239,68,68,0.12)" : "rgba(16,185,129,0.12)", color: (k.trend.startsWith("+") || k.trend === "↑") ? "#EF4444" : "#10B981" }}>
                        {k.trend}
                      </span>
                    )}
                  </div>
                  <div className="text-3xl font-black mb-1" style={{ color: k.color, letterSpacing: "-0.04em" }}>
                    {k.label === "Total Employees" ? <AnimatedNumber target={k.numVal} /> :
                     k.label === "High Risk" ? <AnimatedNumber target={k.numVal} duration={1000} /> :
                     k.label === "Medium Risk" ? <AnimatedNumber target={k.numVal} duration={1100} /> :
                     k.label === "Low Risk" ? <AnimatedNumber target={k.numVal} duration={1300} /> :
                     k.display}
                  </div>
                  <div className="text-[11px]" style={{ color: "rgba(253,251,247,0.28)" }}>{k.sub}</div>
                  <div className="mt-3 h-0.5 rounded-full" style={{ background: `linear-gradient(to right, ${k.color}40, transparent)` }} />
                </GlassCard>
              ))}
            </div>

            {/* Charts row 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
              <GlassCard className="chart-card lg:col-span-2 p-6">
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h3 className="text-sm font-bold mb-0.5">Burnout Risk Trend</h3>
                    <p className="text-xs" style={{ color: "rgba(253,251,247,0.3)" }}>12-month risk category distribution</p>
                  </div>
                </div>
                <div style={{ height: 220 }}><Line data={trendData} options={lineOpts} /></div>
              </GlassCard>
              <GlassCard className="chart-card p-6">
                <div className="mb-5">
                  <h3 className="text-sm font-bold mb-0.5">Risk Distribution</h3>
                  <p className="text-xs" style={{ color: "rgba(253,251,247,0.3)" }}>Current workforce breakdown</p>
                </div>
                <div style={{ height: 220 }}><Doughnut data={riskDist} options={donutOpts} /></div>
              </GlassCard>
            </div>

            {/* Charts row 2 + table */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 mb-4">
              <GlassCard className="chart-card lg:col-span-2 p-6">
                <div className="mb-5">
                  <h3 className="text-sm font-bold mb-0.5">Department Risk</h3>
                  <p className="text-xs" style={{ color: "rgba(253,251,247,0.3)" }}>Burnout risk % by department</p>
                </div>
                <div style={{ height: 240 }}><Bar data={deptChart} options={barOpts} /></div>
              </GlassCard>

              {/* Employee table */}
              <GlassCard className="table-card lg:col-span-3 p-6">
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h3 className="text-sm font-bold mb-0.5">High-Risk Employees</h3>
                    <p className="text-xs" style={{ color: "rgba(253,251,247,0.3)" }}>Click a row to view detailed analysis</p>
                  </div>
                  <div className="px-2.5 py-1 rounded-lg text-[10px] font-bold" style={{ background: "rgba(239,68,68,0.1)", color: "#EF4444", border: "1px solid rgba(239,68,68,0.2)" }}>103 flagged</div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                        {["Employee", "Department", "Risk Score", "Level", "Trend"].map((h) => (
                          <th key={h} className="text-left pb-3 font-semibold uppercase tracking-[0.12em]" style={{ color: "rgba(253,251,247,0.25)", fontSize: "10px" }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {employees.map((e, i) => (
                        <tr key={i} className="cursor-pointer transition-all duration-150" style={{ borderBottom: "1px solid rgba(255,255,255,0.035)" }}
                          onClick={() => setSelectedEmployee(e)}
                          onMouseEnter={(el) => { el.currentTarget.style.background = "rgba(212,175,55,0.04)"; el.currentTarget.style.transform = "translateX(2px)"; }}
                          onMouseLeave={(el) => { el.currentTarget.style.background = "transparent"; el.currentTarget.style.transform = "translateX(0)"; }}>
                          <td className="py-3 font-medium" style={{ color: "rgba(253,251,247,0.8)" }}>{e.name}</td>
                          <td className="py-3" style={{ color: "rgba(253,251,247,0.4)" }}>{e.dept}</td>
                          <td className="py-3">
                            <div className="flex items-center gap-2">
                              <div className="h-1.5 rounded-full w-16 overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
                                <div className="h-full rounded-full" style={{ width: `${e.score}%`, background: riskColor(e.risk) }} />
                              </div>
                              <span className="font-bold" style={{ color: riskColor(e.risk) }}>{e.score}</span>
                            </div>
                          </td>
                          <td className="py-3">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold" style={{ background: riskBg(e.risk), color: riskColor(e.risk), border: `1px solid ${riskColor(e.risk)}30` }}>{e.risk}</span>
                          </td>
                          <td className="py-3 font-bold text-sm" style={{ color: e.trend === "↑" ? "#EF4444" : e.trend === "↓" ? "#10B981" : "rgba(253,251,247,0.3)" }}>{e.trend}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </GlassCard>
            </div>

            {/* Department Heatmap */}
            <GlassCard className="chart-card p-6 mb-4">
              <HeatmapCard />
            </GlassCard>

            {/* Disclaimer */}
            <GlassCard className="p-4 mb-4" style={{ border: "1px solid rgba(212,175,55,0.1)" }}>
              <div className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background: "rgba(212,175,55,0.1)", border: "1px solid rgba(212,175,55,0.3)" }}>
                  <span style={{ color: "#D4AF37", fontSize: "10px", fontWeight: 800 }}>!</span>
                </div>
                <p className="text-xs leading-relaxed" style={{ color: "rgba(253,251,247,0.4)" }}>
                  <strong style={{ color: "rgba(212,175,55,0.7)" }}>Clinical Disclaimer:</strong> These predictions are AI-generated risk indicators based on proxy behavioral metrics only. They are NOT clinical burnout diagnoses. All outputs must be reviewed and validated by qualified HR professionals before any employment decisions are made. Data processed in compliance with GDPR and India IT Act 2000.
                </p>
              </div>
            </GlassCard>
          </>
        )}

        {/* ══ UPLOAD TAB ═════════════════════════════════════════════════ */}
        {activeTab === "upload" && (
          <>
            <div className="mb-8">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] mb-2" style={{ color: "rgba(212,175,55,0.6)" }}>File Upload Center</p>
              <h1 className="text-3xl font-black mb-1" style={{ letterSpacing: "-0.03em" }}>Upload HRMS Data</h1>
              <p className="text-sm" style={{ color: "rgba(253,251,247,0.32)" }}>Supports CSV (recommended), XLSX (recommended), PDF (experimental)</p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <GlassCard className="p-6 mb-4">
                  <div ref={dragRef} data-testid="upload-dropzone"
                    onDragOver={(e) => { e.preventDefault(); setUploadState("dragging"); }}
                    onDragLeave={() => setUploadState("idle")}
                    onDrop={(e) => { e.preventDefault(); setUploadState("idle"); simulateUpload(); }}
                    className="rounded-xl border-2 border-dashed transition-all duration-300 flex flex-col items-center justify-center cursor-pointer"
                    style={{ height: 260, borderColor: uploadState === "dragging" ? "rgba(212,175,55,0.6)" : "rgba(212,175,55,0.2)", background: uploadState === "dragging" ? "rgba(212,175,55,0.04)" : "rgba(255,255,255,0.015)" }}
                    onClick={() => uploadState === "idle" && simulateUpload()}>
                    {uploadState === "idle" && (
                      <>
                        <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4" style={{ background: "rgba(212,175,55,0.08)", border: "1px solid rgba(212,175,55,0.2)" }}>
                          <svg width="24" height="24" fill="none" viewBox="0 0 24 24"><path d="M12 16V8M8 12l4-4 4 4" stroke="#D4AF37" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/><path d="M4 16.5A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5" stroke="#D4AF37" strokeWidth="1.8" strokeLinecap="round"/></svg>
                        </div>
                        <p className="font-bold mb-1" style={{ color: "rgba(253,251,247,0.8)" }}>Drop your HRMS export here</p>
                        <p className="text-sm" style={{ color: "rgba(253,251,247,0.3)" }}>or click to upload · CSV, XLSX, PDF</p>
                        <div className="flex items-center gap-2 mt-4">
                          {["CSV", "XLSX", "PDF"].map((f) => (
                            <span key={f} className="px-2.5 py-0.5 rounded-full text-[10px] font-bold" style={{ background: "rgba(212,175,55,0.08)", border: "1px solid rgba(212,175,55,0.15)", color: "rgba(212,175,55,0.6)" }}>{f}</span>
                          ))}
                        </div>
                      </>
                    )}
                    {uploadState === "dragging" && <div className="text-center"><div className="text-4xl mb-3">📂</div><p className="font-bold" style={{ color: "#D4AF37" }}>Release to upload</p></div>}
                    {uploadState === "processing" && (
                      <div className="w-full px-8 text-center">
                        <div className="w-12 h-12 rounded-full border-2 border-[#D4AF37] border-t-transparent animate-spin mx-auto mb-4" />
                        <p className="font-bold mb-3" style={{ color: "rgba(253,251,247,0.8)" }}>Processing file…</p>
                        <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
                          <div className="h-full rounded-full transition-all duration-200" style={{ width: `${progress}%`, background: "linear-gradient(90deg, #D4AF37, #f0d878)" }} />
                        </div>
                        <p className="text-xs mt-2 font-semibold" style={{ color: "rgba(212,175,55,0.6)" }}>{Math.round(progress)}%</p>
                      </div>
                    )}
                    {uploadState === "done" && (
                      <div className="text-center">
                        <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.3)" }}>
                          <svg width="22" height="22" fill="none" viewBox="0 0 22 22"><path d="M5 11l4 4 8-8" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        </div>
                        <p className="font-bold mb-1" style={{ color: "#10B981" }}>Analysis complete</p>
                        <p className="text-sm" style={{ color: "rgba(253,251,247,0.35)" }}>1,247 employees · 89 high risk · 94% accuracy</p>
                        <button onClick={() => { setUploadState("idle"); setActiveTab("overview"); }} className="mt-4 px-5 py-2 rounded-full text-xs font-bold transition-all hover:scale-105" style={{ background: "rgba(212,175,55,0.12)", color: "#D4AF37", border: "1px solid rgba(212,175,55,0.25)" }}>View Results</button>
                      </div>
                    )}
                  </div>
                </GlassCard>

                <GlassCard className="p-6">
                  <h3 className="text-sm font-bold mb-4">Upload History</h3>
                  <div className="space-y-3">
                    {uploads.map((u) => (
                      <div key={u.name} className="flex items-center justify-between py-3 px-4 rounded-xl" style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.05)" }}>
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "rgba(212,175,55,0.08)", border: "1px solid rgba(212,175,55,0.15)" }}>
                            <svg width="14" height="14" fill="none" viewBox="0 0 14 14"><path d="M2 2h8l2 2v8a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V2Z" stroke="#D4AF37" strokeWidth="1.2"/><path d="M8 2v3h4" stroke="#D4AF37" strokeWidth="1.2"/></svg>
                          </div>
                          <div>
                            <p className="text-xs font-semibold" style={{ color: "rgba(253,251,247,0.75)" }}>{u.name}</p>
                            <p className="text-[10px]" style={{ color: "rgba(253,251,247,0.3)" }}>{u.date} · {u.rows.toLocaleString()} rows</p>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold px-2.5 py-1 rounded-full"
                          style={{ background: u.status === "Processed" ? "rgba(16,185,129,0.1)" : "rgba(245,158,11,0.1)", color: u.status === "Processed" ? "#10B981" : "#F59E0B", border: `1px solid ${u.status === "Processed" ? "rgba(16,185,129,0.25)" : "rgba(245,158,11,0.25)"}` }}>
                          {u.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              </div>

              {/* Sidebar */}
              <div className="space-y-4">
                <GlassCard className="p-5">
                  <h4 className="text-xs font-bold uppercase tracking-[0.15em] mb-4" style={{ color: "rgba(212,175,55,0.7)" }}>Schema Requirements</h4>
                  <div className="space-y-2.5">
                    {[{ col: "employee_id", req: true }, { col: "department", req: true }, { col: "overtime_hours", req: true }, { col: "attendance_rate", req: true }, { col: "leave_days_used", req: false }, { col: "performance_score", req: false }, { col: "engagement_score", req: false }].map((c) => (
                      <div key={c.col} className="flex items-center justify-between">
                        <code className="text-[11px]" style={{ color: "rgba(253,251,247,0.5)", fontFamily: "monospace" }}>{c.col}</code>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md" style={{ background: c.req ? "rgba(239,68,68,0.1)" : "rgba(16,185,129,0.1)", color: c.req ? "#EF4444" : "#10B981" }}>{c.req ? "Required" : "Optional"}</span>
                      </div>
                    ))}
                  </div>
                </GlassCard>
                <GlassCard className="p-5" style={{ border: "1px solid rgba(59,130,246,0.12)" }}>
                  <h4 className="text-xs font-bold uppercase tracking-[0.15em] mb-3" style={{ color: "rgba(59,130,246,0.7)" }}>Processing Pipeline</h4>
                  <div className="space-y-3">
                    {["Schema validation", "Deduplication", "Normalization", "Feature extraction", "XGBoost inference", "Risk scoring"].map((step, i) => (
                      <div key={step} className="flex items-center gap-2.5">
                        <div className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 text-[8px] font-black" style={{ background: "rgba(59,130,246,0.12)", color: "#3B82F6", border: "1px solid rgba(59,130,246,0.2)" }}>{i + 1}</div>
                        <span className="text-xs" style={{ color: "rgba(253,251,247,0.45)" }}>{step}</span>
                      </div>
                    ))}
                  </div>
                </GlassCard>
                <GlassCard className="p-5" style={{ border: "1px solid rgba(239,68,68,0.1)" }}>
                  <div className="flex items-start gap-2.5">
                    <span style={{ color: "#F59E0B" }}>⚠</span>
                    <div>
                      <p className="text-[11px] font-bold mb-1" style={{ color: "rgba(245,158,11,0.9)" }}>PDF Upload — Experimental</p>
                      <p className="text-[11px] leading-relaxed" style={{ color: "rgba(253,251,247,0.3)" }}>PDF extraction may require manual correction. Use CSV or XLSX for best results.</p>
                    </div>
                  </div>
                </GlassCard>
              </div>
            </div>
          </>
        )}

        {/* ══ SIMULATOR TAB ══════════════════════════════════════════════ */}
        {activeTab === "simulator" && <WhatIfSimulator />}

        {/* ══ SETTINGS TAB ═══════════════════════════════════════════════ */}
        {activeTab === "settings" && <SettingsPanel />}

      </div>
    </div>
  );
}
