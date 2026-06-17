import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

const alerts = [
  { id: 1, severity: "critical", title: "Critical: Redacted #4421", body: "Risk score reached 91/100 — immediate action required.", dept: "Operations", time: "2 min ago", read: false },
  { id: 2, severity: "critical", title: "Critical: Redacted #8802", body: "Risk score surged from 72 to 88 in 48 hours.", dept: "Sales", time: "18 min ago", read: false },
  { id: 3, severity: "high", title: "New High-Risk: Redacted #3302", body: "Crossed 84% threshold. Monthly overtime exceeded 42 hours.", dept: "Engineering", time: "1 hr ago", read: false },
  { id: 4, severity: "high", title: "Trend Alert: Sales dept", body: "Department burnout risk increased 8% this week.", dept: "Sales", time: "3 hr ago", read: true },
  { id: 5, severity: "medium", title: "Prediction run complete", body: "1,247 employees analyzed. Report ready for review.", dept: "System", time: "Dec 01 09:14", read: true },
  { id: 6, severity: "info", title: "Data upload successful", body: "hrms_export_q4_2024.csv processed. 1,247 rows validated.", dept: "System", time: "Dec 01 09:10", read: true },
];

const sevColor = (s: string) =>
  s === "critical" ? "#EF4444" : s === "high" ? "#F59E0B" : s === "medium" ? "#3B82F6" : "#10B981";
const sevBg = (s: string) =>
  s === "critical" ? "rgba(239,68,68,0.08)" : s === "high" ? "rgba(245,158,11,0.08)" : s === "medium" ? "rgba(59,130,246,0.08)" : "rgba(16,185,129,0.06)";
const sevLabel = (s: string) =>
  s === "critical" ? "CRITICAL" : s === "high" ? "HIGH" : s === "medium" ? "MEDIUM" : "INFO";

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function NotificationCenter({ open, onClose }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [readIds, setReadIds] = useState<number[]>([4, 5, 6]);

  useEffect(() => {
    if (!panelRef.current) return;
    if (open) {
      gsap.fromTo(panelRef.current,
        { opacity: 0, x: 40 },
        { opacity: 1, x: 0, duration: 0.35, ease: "power3.out" }
      );
      gsap.from(".notif-item", { opacity: 0, y: 10, stagger: 0.05, duration: 0.4, delay: 0.1, ease: "power3.out" });
    } else {
      gsap.to(panelRef.current, { opacity: 0, x: 40, duration: 0.25, ease: "power2.in" });
    }
  }, [open]);

  const unread = alerts.filter((a) => !readIds.includes(a.id)).length;

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-[80]" onClick={onClose} />

      {/* Panel */}
      <div
        ref={panelRef}
        className="fixed top-16 right-4 z-[90] w-[360px] rounded-2xl overflow-hidden"
        style={{
          background: "rgba(8,6,14,0.96)",
          backdropFilter: "blur(24px)",
          border: "1px solid rgba(255,255,255,0.08)",
          boxShadow: "0 24px 60px rgba(0,0,0,0.6)",
          maxHeight: "calc(100vh - 80px)",
          overflowY: "auto",
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", position: "sticky", top: 0, background: "rgba(8,6,14,0.98)", zIndex: 1 }}>
          <div className="flex items-center gap-2.5">
            <h3 className="text-sm font-bold" style={{ color: "#FDFBF7" }}>Alerts</h3>
            {unread > 0 && (
              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-black"
                style={{ background: "#EF4444", color: "#fff" }}>{unread}</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              className="text-[10px] font-semibold transition-colors"
              style={{ color: "rgba(212,175,55,0.6)" }}
              onClick={() => setReadIds(alerts.map((a) => a.id))}
              onMouseEnter={(e) => (e.currentTarget.style.color = "rgba(212,175,55,1)")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(212,175,55,0.6)")}
            >
              Mark all read
            </button>
            <button
              className="w-6 h-6 rounded-full flex items-center justify-center text-xs transition-colors"
              style={{ background: "rgba(255,255,255,0.06)", color: "rgba(253,251,247,0.4)" }}
              onClick={onClose}
            >✕</button>
          </div>
        </div>

        {/* Alert list */}
        <div className="divide-y" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
          {alerts.map((alert) => {
            const isRead = readIds.includes(alert.id);
            const col = sevColor(alert.severity);
            return (
              <div
                key={alert.id}
                className="notif-item px-5 py-4 transition-colors cursor-pointer"
                style={{ background: isRead ? "transparent" : sevBg(alert.severity) }}
                onMouseEnter={(e) => (e.currentTarget.style.background = isRead ? "rgba(255,255,255,0.02)" : sevBg(alert.severity))}
                onMouseLeave={(e) => (e.currentTarget.style.background = isRead ? "transparent" : sevBg(alert.severity))}
                onClick={() => setReadIds((prev) => [...prev, alert.id])}
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex-shrink-0">
                    {!isRead && <div className="w-1.5 h-1.5 rounded-full" style={{ background: col, boxShadow: `0 0 5px ${col}` }} />}
                    {isRead && <div className="w-1.5 h-1.5 rounded-full" style={{ background: "rgba(255,255,255,0.1)" }} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[9px] font-black px-1.5 py-0.5 rounded"
                        style={{ background: `${col}18`, color: col }}>{sevLabel(alert.severity)}</span>
                      <span className="text-[9px] font-medium" style={{ color: "rgba(253,251,247,0.25)" }}>{alert.dept}</span>
                    </div>
                    <p className="text-xs font-semibold mb-0.5 truncate" style={{ color: isRead ? "rgba(253,251,247,0.5)" : "#FDFBF7" }}>
                      {alert.title}
                    </p>
                    <p className="text-[11px] leading-relaxed" style={{ color: "rgba(253,251,247,0.35)" }}>{alert.body}</p>
                    <p className="text-[10px] mt-1.5" style={{ color: "rgba(253,251,247,0.2)" }}>{alert.time}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
