import { useState } from "react";

interface SliderProps { label: string; value: number; min: number; max: number; unit: string; color: string; onChange: (v: number) => void; }
function Slider({ label, value, min, max, unit, color, onChange }: SliderProps) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="mb-5">
      <div className="flex items-center justify-between mb-2">
        <label className="text-xs font-semibold" style={{ color: "rgba(253,251,247,0.55)" }}>{label}</label>
        <span className="text-sm font-black" style={{ color }}>{value}{unit}</span>
      </div>
      <div className="relative h-1.5 rounded-full" style={{ background: "rgba(255,255,255,0.06)" }}>
        <div className="absolute h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
        <input type="range" min={min} max={max} value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-0 w-full opacity-0 cursor-pointer h-full" />
      </div>
    </div>
  );
}

interface ToggleProps { label: string; desc: string; value: boolean; onChange: (v: boolean) => void; }
function Toggle({ label, desc, value, onChange }: ToggleProps) {
  return (
    <div className="flex items-start justify-between py-3.5" style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
      <div className="pr-4">
        <p className="text-sm font-semibold mb-0.5" style={{ color: "rgba(253,251,247,0.75)" }}>{label}</p>
        <p className="text-xs" style={{ color: "rgba(253,251,247,0.3)" }}>{desc}</p>
      </div>
      <button onClick={() => onChange(!value)} className="flex-shrink-0 w-10 h-5.5 rounded-full transition-all duration-300 relative mt-0.5"
        style={{ width: 40, height: 22, background: value ? "rgba(212,175,55,0.8)" : "rgba(255,255,255,0.1)", border: `1px solid ${value ? "rgba(212,175,55,0.6)" : "rgba(255,255,255,0.1)"}` }}>
        <div className="absolute top-0.5 rounded-full bg-white transition-all duration-300"
          style={{ width: 16, height: 16, left: value ? "calc(100% - 18px)" : "2px" }} />
      </button>
    </div>
  );
}

function GlassCard({ children, title, accent = "#D4AF37" }: { children: React.ReactNode; title: string; accent?: string }) {
  return (
    <div className="rounded-2xl p-6 mb-4" style={{ background: "rgba(12,10,18,0.7)", backdropFilter: "blur(16px)", border: "1px solid rgba(255,255,255,0.07)", boxShadow: "0 4px 32px rgba(0,0,0,0.35)" }}>
      <h3 className="text-xs font-bold uppercase tracking-[0.18em] mb-5" style={{ color: accent }}>{title}</h3>
      {children}
    </div>
  );
}

export default function SettingsPanel() {
  const [criticalThreshold, setCriticalThreshold] = useState(88);
  const [highThreshold, setHighThreshold] = useState(70);
  const [mediumThreshold, setMediumThreshold] = useState(50);
  const [dataRetention, setDataRetention] = useState(90);
  const [anonymization, setAnonymization] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [autoExport, setAutoExport] = useState(false);
  const [gdprMode, setGdprMode] = useState(true);
  const [consentTracking, setConsentTracking] = useState(true);
  const [retraining, setRetraining] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="max-w-3xl">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] mb-2" style={{ color: "rgba(212,175,55,0.6)" }}>Configuration</p>
        <h1 className="text-3xl font-black mb-1" style={{ letterSpacing: "-0.03em" }}>Platform Settings</h1>
        <p className="text-sm" style={{ color: "rgba(253,251,247,0.32)" }}>Super Admin access only. Changes apply to all prediction runs.</p>
      </div>

      {/* Risk thresholds */}
      <GlassCard title="Risk Threshold Configuration" accent="#D4AF37">
        <p className="text-xs mb-5" style={{ color: "rgba(253,251,247,0.3)" }}>
          Scores above each threshold are classified at that risk level. Adjust based on your organizational context.
        </p>
        <Slider label="Critical Risk Threshold" value={criticalThreshold} min={75} max={95} unit="" color="#EF4444" onChange={setCriticalThreshold} />
        <Slider label="High Risk Threshold" value={highThreshold} min={55} max={criticalThreshold - 5} unit="" color="#F59E0B" onChange={setHighThreshold} />
        <Slider label="Medium Risk Threshold" value={mediumThreshold} min={30} max={highThreshold - 5} unit="" color="#3B82F6" onChange={setMediumThreshold} />
        <div className="mt-4 p-3 rounded-xl" style={{ background: "rgba(212,175,55,0.06)", border: "1px solid rgba(212,175,55,0.12)" }}>
          <p className="text-[11px]" style={{ color: "rgba(253,251,247,0.35)" }}>
            Current bands: <strong style={{ color: "#EF4444" }}>Critical ≥{criticalThreshold}</strong> · <strong style={{ color: "#F59E0B" }}>High {highThreshold}–{criticalThreshold - 1}</strong> · <strong style={{ color: "#3B82F6" }}>Medium {mediumThreshold}–{highThreshold - 1}</strong> · <strong style={{ color: "#10B981" }}>Low &lt;{mediumThreshold}</strong>
          </p>
        </div>
      </GlassCard>

      {/* Data & Privacy */}
      <GlassCard title="Data Governance & Privacy" accent="#3B82F6">
        <Slider label="Data Retention Period" value={dataRetention} min={30} max={365} unit=" days" color="#3B82F6" onChange={setDataRetention} />
        <Toggle label="Employee Data Anonymization" desc="Redact employee names and IDs in all reports and exports." value={anonymization} onChange={setAnonymization} />
        <Toggle label="GDPR Compliance Mode" desc="Enforce data minimization, right to erasure, and processing logs." value={gdprMode} onChange={setGdprMode} />
        <Toggle label="Employee Consent Tracking" desc="Require and log employee consent before processing behavioral data." value={consentTracking} onChange={setConsentTracking} />
      </GlassCard>

      {/* Alerts & Automation */}
      <GlassCard title="Alerts & Automation" accent="#10B981">
        <Toggle label="Email Alerts for Critical Risk" desc="Send immediate email to HR admin when an employee crosses the critical threshold." value={emailAlerts} onChange={setEmailAlerts} />
        <Toggle label="Auto-Export Weekly Report" desc="Automatically generate and email a PDF report every Monday at 09:00." value={autoExport} onChange={setAutoExport} />
        <Toggle label="Model Auto-Retraining" desc="Retrain prediction model when new data is uploaded (requires 500+ rows). Experimental." value={retraining} onChange={setRetraining} />
      </GlassCard>

      {/* ML Model info */}
      <GlassCard title="ML Model Information" accent="#9CA3AF">
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: "Model Type", value: "XGBoost + Random Forest Ensemble" },
            { label: "Training Dataset", value: "50,000 workforce records (anonymized)" },
            { label: "Validation Method", value: "5-fold cross-validation, AUC-ROC" },
            { label: "Current Accuracy", value: "94.2% on holdout set" },
            { label: "Last Trained", value: "Nov 15, 2024" },
            { label: "Features Used", value: "52 behavioral indicators" },
          ].map((s) => (
            <div key={s.label} className="rounded-xl p-3.5" style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.05)" }}>
              <p className="text-[9px] font-bold uppercase tracking-[0.18em] mb-1" style={{ color: "rgba(253,251,247,0.25)" }}>{s.label}</p>
              <p className="text-xs font-semibold" style={{ color: "rgba(253,251,247,0.65)" }}>{s.value}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 p-4 rounded-xl" style={{ background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.15)" }}>
          <p className="text-[11px] leading-relaxed" style={{ color: "rgba(253,251,247,0.35)" }}>
            <strong style={{ color: "rgba(245,158,11,0.8)" }}>Ethics notice:</strong> This model predicts burnout risk using proxy behavioral metrics. It is NOT a clinical diagnostic tool. Predictions must be reviewed by qualified HR professionals. Employee monitoring must comply with local labor laws (India IT Act 2000, future DPDP Act) and internal ethics policies.
          </p>
        </div>
      </GlassCard>

      {/* Save */}
      <div className="flex items-center gap-4 mt-2">
        <button onClick={handleSave} className="font-bold text-sm px-8 py-3.5 rounded-2xl transition-all duration-300 hover:scale-105"
          style={{ background: saved ? "linear-gradient(135deg, #10B981 0%, #34d399 100%)" : "linear-gradient(135deg, #D4AF37 0%, #ebd074 100%)", color: "#0a0a0a", boxShadow: "0 0 24px rgba(212,175,55,0.25)" }}>
          {saved ? "✓ Settings Saved" : "Save Configuration"}
        </button>
        <p className="text-xs" style={{ color: "rgba(253,251,247,0.2)" }}>Changes take effect on next prediction run.</p>
      </div>
    </div>
  );
}
