import { useState, useEffect, useRef } from "react";
import gsap from "gsap";

// ── Risk model ─────────────────────────────────────────────────────────────
// Weighted formula using 6 behavioral signals, mirrors XGBoost output range
function calcRisk(inputs: Inputs): number {
  const {
    overtime,       // 0-60 h/week    — higher = worse
    attendance,     // 60-100 %       — lower = worse
    leaveDays,      // 0-30 days used — higher = worse (burned out don't take leave OR take too many)
    performance,    // 30-100         — lower = worse
    engagement,     // 20-100         — lower = worse
    meetingLoad,    // 0-40 h/week    — higher = worse
  } = inputs;

  // Normalize each to 0-1 risk contribution
  const w1 = Math.min(overtime / 60, 1);                    // overtime risk
  const w2 = 1 - Math.min((attendance - 60) / 40, 1);       // attendance (100% = 0 risk)
  const w3 = Math.min(leaveDays / 30, 1) * 0.5 + (leaveDays < 2 ? 0.4 : 0); // leave extremes bad
  const w4 = 1 - Math.min((performance - 30) / 70, 1);      // performance
  const w5 = 1 - Math.min((engagement - 20) / 80, 1);       // engagement
  const w6 = Math.min(meetingLoad / 40, 1);                  // meeting load

  // Weighted sum → 0-100 score
  const score = (w1 * 0.28 + w2 * 0.22 + w3 * 0.12 + w4 * 0.16 + w5 * 0.14 + w6 * 0.08) * 100;
  return Math.round(Math.min(Math.max(score, 0), 100));
}

function riskLevel(score: number): string {
  if (score >= 88) return "Critical";
  if (score >= 70) return "High";
  if (score >= 50) return "Medium";
  return "Low";
}
function riskColor(score: number): string {
  if (score >= 88) return "#EF4444";
  if (score >= 70) return "#F59E0B";
  if (score >= 50) return "#3B82F6";
  return "#10B981";
}

function getRecommendations(score: number, inputs: Inputs): string[] {
  const recs: string[] = [];
  if (inputs.overtime > 45) recs.push("Reduce weekly overtime below 45h — current load is unsustainable long-term.");
  if (inputs.attendance < 78) recs.push("Investigate attendance pattern — absences may signal early disengagement.");
  if (inputs.leaveDays < 3) recs.push("Encourage utilization of accrued leave — burnout risk rises with no recovery time.");
  if (inputs.performance < 55) recs.push("Schedule a manager 1-on-1 to understand performance blockers.");
  if (inputs.engagement < 40) recs.push("Engagement is critically low — consider team assignment or role review.");
  if (inputs.meetingLoad > 25) recs.push("Meeting load exceeds 25h/week — block deep-work time and audit recurring calls.");
  if (score >= 88) recs.push("Immediate escalation to HR recommended. EAP referral advised.");
  if (score < 40 && recs.length === 0) recs.push("Employee appears healthy. Continue monitoring monthly.");
  return recs.slice(0, 4);
}

// Department benchmarks (avg risk score)
const deptBenchmarks = [
  { dept: "Operations", score: 74 },
  { dept: "Sales", score: 71 },
  { dept: "Support", score: 68 },
  { dept: "Marketing", score: 64 },
  { dept: "Product", score: 61 },
  { dept: "Engineering", score: 55 },
  { dept: "Finance", score: 51 },
  { dept: "HR", score: 45 },
];

interface Inputs {
  overtime: number;
  attendance: number;
  leaveDays: number;
  performance: number;
  engagement: number;
  meetingLoad: number;
}

// ── Slider component ────────────────────────────────────────────────────────
interface SliderProps {
  label: string;
  sublabel: string;
  value: number;
  min: number;
  max: number;
  unit: string;
  highIsBad: boolean;
  onChange: (v: number) => void;
}
function Slider({ label, sublabel, value, min, max, unit, highIsBad, onChange }: SliderProps) {
  const pct = ((value - min) / (max - min)) * 100;
  const dangerPct = highIsBad ? pct : 100 - pct;
  const trackColor =
    dangerPct > 75 ? "#EF4444" : dangerPct > 50 ? "#F59E0B" : dangerPct > 25 ? "#3B82F6" : "#10B981";
  return (
    <div className="mb-5">
      <div className="flex items-center justify-between mb-2">
        <div>
          <p className="text-xs font-semibold" style={{ color: "rgba(253,251,247,0.7)" }}>{label}</p>
          <p className="text-[10px]" style={{ color: "rgba(253,251,247,0.3)" }}>{sublabel}</p>
        </div>
        <div className="text-right">
          <span className="text-lg font-black" style={{ color: trackColor, letterSpacing: "-0.03em" }}>
            {value}
          </span>
          <span className="text-xs ml-0.5" style={{ color: "rgba(253,251,247,0.35)" }}>{unit}</span>
        </div>
      </div>
      <div className="relative h-2 rounded-full" style={{ background: "rgba(255,255,255,0.06)" }}>
        <div className="absolute top-0 left-0 h-full rounded-full transition-all duration-150"
          style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${trackColor}60, ${trackColor})` }} />
        <input type="range" min={min} max={max} step={1} value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
        {/* Thumb indicator */}
        <div className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 shadow-lg transition-all duration-150 pointer-events-none"
          style={{ left: `calc(${pct}% - 8px)`, background: "#0a0a12", borderColor: trackColor, boxShadow: `0 0 8px ${trackColor}80` }} />
      </div>
      <div className="flex justify-between mt-1">
        <span className="text-[9px]" style={{ color: "rgba(253,251,247,0.18)" }}>{min}{unit}</span>
        <span className="text-[9px]" style={{ color: "rgba(253,251,247,0.18)" }}>{max}{unit}</span>
      </div>
    </div>
  );
}

// ── Gauge component ─────────────────────────────────────────────────────────
function RiskGauge({ score }: { score: number }) {
  const col = riskColor(score);
  const level = riskLevel(score);
  const r = 80, cx = 100, cy = 105;
  const circumference = Math.PI * r; // half circle
  const progress = (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: 200, height: 120 }}>
        <svg width="200" height="120" viewBox="0 0 200 120">
          {/* Background arc */}
          <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
            fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="14" strokeLinecap="round"/>
          {/* Score arc */}
          <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
            fill="none" stroke={col} strokeWidth="14" strokeLinecap="round"
            strokeDasharray={`${progress} ${circumference}`}
            style={{ transition: "stroke-dasharray 0.6s ease, stroke 0.4s ease", filter: `drop-shadow(0 0 6px ${col}80)` }}/>
          {/* Tick marks */}
          {[0, 25, 50, 75, 100].map((v) => {
            const angle = Math.PI * (1 - v / 100);
            const ix = cx + r * Math.cos(angle), iy = cy - r * Math.sin(angle);
            const ox = cx + (r + 8) * Math.cos(angle), oy = cy - (r + 8) * Math.sin(angle);
            return <line key={v} x1={ix} y1={iy} x2={ox} y2={oy} stroke="rgba(255,255,255,0.15)" strokeWidth="1.5"/>;
          })}
        </svg>
        {/* Center score */}
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-2">
          <div className="text-5xl font-black leading-none transition-all duration-500" style={{ color: col, letterSpacing: "-0.05em" }}>
            {score}
          </div>
          <div className="text-[10px] font-bold uppercase tracking-widest mt-0.5" style={{ color: "rgba(253,251,247,0.3)" }}>
            / 100
          </div>
        </div>
      </div>
      {/* Level badge */}
      <div className="mt-2 px-5 py-1.5 rounded-full font-black text-sm tracking-wide"
        style={{ background: `${col}14`, color: col, border: `1px solid ${col}30` }}>
        {level} Risk
      </div>
    </div>
  );
}

// ── Main component ──────────────────────────────────────────────────────────
export default function WhatIfSimulator() {
  const [inputs, setInputs] = useState<Inputs>({
    overtime: 28,
    attendance: 87,
    leaveDays: 8,
    performance: 72,
    engagement: 65,
    meetingLoad: 14,
  });
  const scoreRef = useRef(calcRisk(inputs));
  const score = calcRisk(inputs);
  const col = riskColor(score);
  const recs = getRecommendations(score, inputs);

  const set = (k: keyof Inputs) => (v: number) =>
    setInputs((prev) => ({ ...prev, [k]: v }));

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] mb-2"
          style={{ color: "rgba(212,175,55,0.6)" }}>
          Predictive Analytics
        </p>
        <h1 className="text-3xl font-black mb-1" style={{ letterSpacing: "-0.03em" }}>
          What-If Simulator
        </h1>
        <p className="text-sm" style={{ color: "rgba(253,251,247,0.32)" }}>
          Drag sliders to adjust behavioral signals and see the burnout risk score update in real time.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* ── Sliders ── */}
        <div className="lg:col-span-3 rounded-2xl p-6"
          style={{ background: "rgba(12,10,18,0.7)", backdropFilter: "blur(16px)", border: "1px solid rgba(255,255,255,0.07)" }}>
          <h3 className="text-xs font-bold uppercase tracking-[0.18em] mb-6"
            style={{ color: "rgba(212,175,55,0.6)" }}>
            Behavioral Signal Inputs
          </h3>
          <Slider label="Overtime Hours" sublabel="Hours per week beyond standard 40h"
            value={inputs.overtime} min={0} max={60} unit="h" highIsBad onChange={set("overtime")} />
          <Slider label="Attendance Rate" sublabel="% of scheduled days present"
            value={inputs.attendance} min={60} max={100} unit="%" highIsBad={false} onChange={set("attendance")} />
          <Slider label="Leave Days Used" sublabel="Annual leave days taken this year"
            value={inputs.leaveDays} min={0} max={30} unit="d" highIsBad={false} onChange={set("leaveDays")} />
          <Slider label="Performance Score" sublabel="Manager-assessed performance (last review)"
            value={inputs.performance} min={30} max={100} unit="" highIsBad={false} onChange={set("performance")} />
          <Slider label="Engagement Score" sublabel="Pulse survey result (last 30 days)"
            value={inputs.engagement} min={20} max={100} unit="" highIsBad={false} onChange={set("engagement")} />
          <Slider label="Meeting Load" sublabel="Hours in meetings per week"
            value={inputs.meetingLoad} min={0} max={40} unit="h" highIsBad onChange={set("meetingLoad")} />

          {/* Reset */}
          <button
            onClick={() => setInputs({ overtime: 28, attendance: 87, leaveDays: 8, performance: 72, engagement: 65, meetingLoad: 14 })}
            className="text-xs font-semibold px-4 py-2 rounded-xl transition-all hover:scale-105"
            style={{ background: "rgba(255,255,255,0.04)", color: "rgba(253,251,247,0.4)", border: "1px solid rgba(255,255,255,0.07)" }}>
            Reset to defaults
          </button>
        </div>

        {/* ── Risk panel ── */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          {/* Score card */}
          <div className="rounded-2xl p-6 flex flex-col items-center"
            style={{ background: "rgba(12,10,18,0.7)", backdropFilter: "blur(16px)", border: `1px solid ${col}20` }}>
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] mb-4 self-start"
              style={{ color: "rgba(253,251,247,0.3)" }}>Live Risk Score</h3>
            <RiskGauge score={score} />

            {/* Score bar breakdown */}
            <div className="mt-5 w-full space-y-2">
              {[
                { label: "Critical ≥88", col: "#EF4444", active: score >= 88 },
                { label: "High 70-87", col: "#F59E0B", active: score >= 70 && score < 88 },
                { label: "Medium 50-69", col: "#3B82F6", active: score >= 50 && score < 70 },
                { label: "Low <50", col: "#10B981", active: score < 50 },
              ].map((b) => (
                <div key={b.label} className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ background: b.active ? b.col : "rgba(255,255,255,0.1)", boxShadow: b.active ? `0 0 5px ${b.col}` : "none" }} />
                  <span className="text-[10px] font-semibold"
                    style={{ color: b.active ? b.col : "rgba(253,251,247,0.25)" }}>
                    {b.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Signal health bars */}
          <div className="rounded-2xl p-5"
            style={{ background: "rgba(12,10,18,0.7)", backdropFilter: "blur(16px)", border: "1px solid rgba(255,255,255,0.07)" }}>
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] mb-4"
              style={{ color: "rgba(253,251,247,0.3)" }}>Signal Breakdown</h3>
            {[
              { label: "Overtime", pct: Math.min(inputs.overtime / 60 * 100, 100), bad: true },
              { label: "Attendance", pct: ((inputs.attendance - 60) / 40) * 100, bad: false },
              { label: "Performance", pct: ((inputs.performance - 30) / 70) * 100, bad: false },
              { label: "Engagement", pct: ((inputs.engagement - 20) / 80) * 100, bad: false },
              { label: "Meeting Load", pct: Math.min(inputs.meetingLoad / 40 * 100, 100), bad: true },
            ].map((s) => {
              const dangerPct = s.bad ? s.pct : 100 - s.pct;
              const c = dangerPct > 70 ? "#EF4444" : dangerPct > 45 ? "#F59E0B" : "#10B981";
              return (
                <div key={s.label} className="mb-3">
                  <div className="flex justify-between mb-1">
                    <span className="text-[10px] font-medium" style={{ color: "rgba(253,251,247,0.4)" }}>{s.label}</span>
                    <span className="text-[10px] font-bold" style={{ color: c }}>
                      {s.bad ? (dangerPct > 70 ? "High" : dangerPct > 45 ? "Moderate" : "OK") : (dangerPct > 70 ? "High" : dangerPct > 45 ? "Moderate" : "OK")}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.05)" }}>
                    <div className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${s.pct}%`, background: c }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recommendations */}
      <div className="mt-5 rounded-2xl p-6"
        style={{ background: "rgba(12,10,18,0.7)", backdropFilter: "blur(16px)", border: "1px solid rgba(255,255,255,0.07)" }}>
        <h3 className="text-xs font-bold uppercase tracking-[0.18em] mb-4"
          style={{ color: "rgba(212,175,55,0.6)" }}>
          AI-Generated Recommendations
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {recs.map((r, i) => (
            <div key={i} className="flex items-start gap-3 p-3.5 rounded-xl"
              style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.05)" }}>
              <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 text-[9px] font-black mt-0.5"
                style={{ background: `${col}14`, color: col, border: `1px solid ${col}25` }}>
                {i + 1}
              </div>
              <p className="text-xs leading-relaxed" style={{ color: "rgba(253,251,247,0.55)" }}>{r}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Department comparison */}
      <div className="mt-5 rounded-2xl p-6"
        style={{ background: "rgba(12,10,18,0.7)", backdropFilter: "blur(16px)", border: "1px solid rgba(255,255,255,0.07)" }}>
        <h3 className="text-xs font-bold uppercase tracking-[0.18em] mb-5"
          style={{ color: "rgba(253,251,247,0.3)" }}>
          How this compares to department averages
        </h3>
        <div className="space-y-3">
          {deptBenchmarks.map((d) => {
            const barCol = riskColor(d.score);
            const isYou = false;
            return (
              <div key={d.dept} className="flex items-center gap-3">
                <span className="text-[11px] font-medium w-24 flex-shrink-0" style={{ color: "rgba(253,251,247,0.45)" }}>
                  {d.dept}
                </span>
                <div className="flex-1 relative h-2.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.05)" }}>
                  <div className="h-full rounded-full" style={{ width: `${d.score}%`, background: barCol, opacity: 0.6 }} />
                  {/* Your score marker */}
                  <div className="absolute top-1/2 -translate-y-1/2 w-0.5 h-4 rounded-full"
                    style={{ left: `${score}%`, background: "#FDFBF7", boxShadow: "0 0 4px rgba(255,255,255,0.8)" }} />
                </div>
                <span className="text-[11px] font-bold w-8 text-right flex-shrink-0" style={{ color: barCol }}>
                  {d.score}
                </span>
              </div>
            );
          })}
          <div className="flex items-center gap-2 mt-3 pt-3" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
            <div className="w-0.5 h-4 rounded-full" style={{ background: "#FDFBF7" }} />
            <span className="text-[10px]" style={{ color: "rgba(253,251,247,0.35)" }}>
              White line = your current score ({score})
            </span>
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="mt-4 p-4 rounded-xl"
        style={{ background: "rgba(245,158,11,0.05)", border: "1px solid rgba(245,158,11,0.12)" }}>
        <p className="text-[11px] leading-relaxed" style={{ color: "rgba(253,251,247,0.3)" }}>
          <strong style={{ color: "rgba(245,158,11,0.7)" }}>Disclaimer:</strong> This simulator uses a simplified weighted model for illustrative purposes only.
          Actual predictions use an XGBoost + Random Forest ensemble trained on 50,000 anonymized records with 52 features.
          Results here are NOT suitable for any employment decision.
        </p>
      </div>
    </div>
  );
}
