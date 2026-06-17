import { useEffect, useRef } from "react";
import gsap from "gsap";

interface Employee {
  name: string;
  dept: string;
  score: number;
  risk: string;
  trend: string;
}

const riskColor = (r: string) =>
  r === "Critical" ? "#EF4444" : r === "High" ? "#F59E0B" : r === "Medium" ? "#3B82F6" : "#10B981";

const riskBg = (r: string) =>
  r === "Critical" ? "rgba(239,68,68,0.08)" : r === "High" ? "rgba(245,158,11,0.08)" : "rgba(59,130,246,0.08)";

// Deterministic fake behavioral indicators based on score
function getIndicators(score: number) {
  return [
    { label: "Overtime Hours / Week", value: Math.round(12 + (score / 100) * 26), max: 40, unit: "h", bad: true },
    { label: "Attendance Rate", value: Math.round(100 - (score / 100) * 22), max: 100, unit: "%", bad: false },
    { label: "Leave Days Used", value: Math.round(2 + (score / 100) * 18), max: 24, unit: "d", bad: true },
    { label: "Performance Score", value: Math.round(85 - (score / 100) * 30), max: 100, unit: "", bad: false },
    { label: "Engagement Score", value: Math.round(80 - (score / 100) * 38), max: 100, unit: "", bad: false },
    { label: "Meeting Load / Week", value: Math.round(8 + (score / 100) * 20), max: 35, unit: "h", bad: true },
  ];
}

function getRecommendations(risk: string) {
  if (risk === "Critical") return [
    "Immediate 1:1 with direct manager required",
    "Refer to Employee Assistance Program (EAP)",
    "Temporary workload redistribution advised",
    "Weekly wellness check-ins for 30 days",
  ];
  if (risk === "High") return [
    "Schedule manager check-in within 5 business days",
    "Review current project load and deadlines",
    "Encourage pending leave utilization",
    "Monitor for 2 weeks — re-evaluate prediction",
  ];
  return [
    "Periodic review recommended in 30 days",
    "Encourage team engagement activities",
    "Monitor attendance and overtime trends",
  ];
}

interface Props {
  employee: Employee | null;
  onClose: () => void;
}

export default function EmployeeModal({ employee, onClose }: Props) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!employee) return;
    const ctx = gsap.context(() => {
      gsap.from(overlayRef.current, { opacity: 0, duration: 0.25 });
      gsap.from(cardRef.current, { opacity: 0, y: 32, scale: 0.97, duration: 0.4, ease: "power3.out" });
      gsap.from(".em-indicator", { opacity: 0, x: -16, stagger: 0.05, duration: 0.5, delay: 0.2, ease: "power3.out" });
      gsap.from(".em-rec", { opacity: 0, x: -12, stagger: 0.06, duration: 0.45, delay: 0.35, ease: "power3.out" });
    });
    return () => ctx.revert();
  }, [employee]);

  if (!employee) return null;

  const indicators = getIndicators(employee.score);
  const recs = getRecommendations(employee.risk);
  const col = riskColor(employee.risk);

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(6px)" }}
      onClick={(e) => { if (e.target === overlayRef.current) onClose(); }}
    >
      <div
        ref={cardRef}
        className="relative w-full max-w-2xl rounded-3xl overflow-hidden"
        style={{
          background: "rgba(10,8,16,0.95)",
          border: `1px solid ${col}25`,
          boxShadow: `0 40px 80px rgba(0,0,0,0.7), 0 0 0 1px ${col}15`,
          backdropFilter: "blur(24px)",
          maxHeight: "90vh",
          overflowY: "auto",
        }}
      >
        {/* Top accent */}
        <div className="h-0.5 w-full" style={{ background: `linear-gradient(90deg, ${col}, transparent)` }} />

        {/* Header */}
        <div className="flex items-start justify-between p-6 pb-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-base font-black"
                style={{ background: riskBg(employee.risk), border: `1px solid ${col}30`, color: col }}>
                {employee.risk[0]}
              </div>
              <div>
                <h2 className="text-lg font-black" style={{ color: "#FDFBF7", letterSpacing: "-0.025em" }}>
                  {employee.name}
                </h2>
                <p className="text-xs" style={{ color: "rgba(253,251,247,0.4)" }}>{employee.dept} · Anonymized Record</p>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center transition-colors"
            style={{ background: "rgba(255,255,255,0.06)", color: "rgba(253,251,247,0.5)" }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.12)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.06)")}
          >
            ✕
          </button>
        </div>

        {/* Risk score hero */}
        <div className="mx-6 mb-5 rounded-2xl p-5" style={{ background: riskBg(employee.risk), border: `1px solid ${col}20` }}>
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] mb-1" style={{ color: "rgba(253,251,247,0.35)" }}>
                Burnout Risk Score
              </p>
              <div className="text-5xl font-black" style={{ color: col, letterSpacing: "-0.04em" }}>
                {employee.score}
                <span className="text-lg ml-1" style={{ color: "rgba(253,251,247,0.3)" }}>/100</span>
              </div>
            </div>
            <div className="text-right">
              <span className="inline-block px-3 py-1.5 rounded-xl text-xs font-bold"
                style={{ background: `${col}18`, color: col, border: `1px solid ${col}30` }}>
                {employee.risk} Risk
              </span>
              <p className="text-xs mt-2" style={{ color: "rgba(253,251,247,0.3)" }}>
                Trend: <span style={{ color: employee.trend === "↑" ? "#EF4444" : employee.trend === "↓" ? "#10B981" : "rgba(253,251,247,0.5)" }}>{employee.trend === "↑" ? "Increasing" : employee.trend === "↓" ? "Decreasing" : "Stable"}</span>
              </p>
            </div>
          </div>
          {/* Score bar */}
          <div className="h-2 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
            <div
              className="h-full rounded-full"
              style={{ width: `${employee.score}%`, background: `linear-gradient(90deg, ${col}80, ${col})`, transition: "width 1s ease" }}
            />
          </div>
        </div>

        {/* Indicators grid */}
        <div className="px-6 mb-5">
          <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] mb-3" style={{ color: "rgba(253,251,247,0.3)" }}>
            Behavioral Signal Analysis
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {indicators.map((ind) => {
              const pct = Math.min(100, (ind.value / ind.max) * 100);
              const indColor = ind.bad ? (pct > 70 ? "#EF4444" : pct > 45 ? "#F59E0B" : "#10B981") : (pct > 70 ? "#10B981" : pct > 45 ? "#F59E0B" : "#EF4444");
              return (
                <div key={ind.label} className="em-indicator rounded-xl p-3.5"
                  style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.06)" }}>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-[10px] font-semibold" style={{ color: "rgba(253,251,247,0.35)" }}>{ind.label}</p>
                    <span className="text-sm font-black" style={{ color: indColor }}>{ind.value}{ind.unit}</span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.05)" }}>
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, background: indColor }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* AI Recommendations */}
        <div className="px-6 mb-6">
          <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] mb-3" style={{ color: "rgba(253,251,247,0.3)" }}>
            AI-Generated HR Recommendations
          </h3>
          <div className="space-y-2">
            {recs.map((rec, i) => (
              <div key={i} className="em-rec flex items-start gap-3 py-2.5 px-3.5 rounded-xl"
                style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.05)" }}>
                <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 text-[9px] font-black mt-0.5"
                  style={{ background: `${col}14`, color: col, border: `1px solid ${col}25` }}>
                  {i + 1}
                </div>
                <p className="text-xs leading-relaxed" style={{ color: "rgba(253,251,247,0.55)" }}>{rec}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mx-6 mb-6 p-3 rounded-xl"
          style={{ background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.15)" }}>
          <p className="text-[10px] leading-relaxed" style={{ color: "rgba(253,251,247,0.3)" }}>
            <strong style={{ color: "rgba(245,158,11,0.7)" }}>Disclaimer:</strong> These are AI-generated risk indicators only. Validate with a qualified HR professional before any employment action.
          </p>
        </div>
      </div>
    </div>
  );
}
