import { useEffect, useRef } from "react";
import gsap from "gsap";

const departments = ["Engineering", "Sales", "Marketing", "HR", "Finance", "Operations", "Product", "Support"];
const riskLevels = ["Critical", "High", "Medium", "Low"];

// Counts per dept × risk level
const data: Record<string, Record<string, number>> = {
  Engineering: { Critical: 1, High: 7, Medium: 31, Low: 259 },
  Sales:       { Critical: 3, High: 19, Medium: 42, Low: 81 },
  Marketing:   { Critical: 2, High: 11, Medium: 29, Low: 56 },
  HR:          { Critical: 0, High: 2, Medium: 14, Low: 168 },
  Finance:     { Critical: 1, High: 5, Medium: 18, Low: 65 },
  Operations:  { Critical: 4, High: 22, Medium: 48, Low: 113 },
  Product:     { Critical: 2, High: 9, Medium: 38, Low: 85 },
  Support:     { Critical: 1, High: 14, Medium: 28, Low: 69 },
};

const heatColor = (count: number, level: string): string => {
  if (count === 0) return "rgba(255,255,255,0.03)";
  const colors: Record<string, [string, string]> = {
    Critical: ["rgba(127,29,29,0.2)", "rgba(239,68,68,0.9)"],
    High:     ["rgba(245,158,11,0.15)", "rgba(245,158,11,0.9)"],
    Medium:   ["rgba(59,130,246,0.12)", "rgba(59,130,246,0.85)"],
    Low:      ["rgba(16,185,129,0.12)", "rgba(16,185,129,0.85)"],
  };
  const maxes: Record<string, number> = { Critical: 4, High: 22, Medium: 48, Low: 259 };
  const t = Math.min(1, count / maxes[level]);
  const [lo, hi] = colors[level] ?? ["transparent", "transparent"];
  // Interpolate opacity
  const alpha = 0.12 + t * 0.78;
  const base = level === "Critical" ? `rgba(239,68,68,${alpha})` : level === "High" ? `rgba(245,158,11,${alpha})` : level === "Medium" ? `rgba(59,130,246,${alpha})` : `rgba(16,185,129,${alpha})`;
  return base;
};

const riskText = (level: string) => level === "Critical" ? "#ef4444" : level === "High" ? "#f59e0b" : level === "Medium" ? "#3b82f6" : "#10b981";

export default function HeatmapCard() {
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".heatmap-cell", {
        opacity: 0, scale: 0.85, stagger: { each: 0.015, from: "random" },
        duration: 0.45, ease: "back.out(1.3)",
      });
    }, gridRef);
    return () => ctx.revert();
  }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold mb-0.5">Department × Risk Heatmap</h3>
          <p className="text-xs" style={{ color: "rgba(253,251,247,0.3)" }}>Employee count per cell — darker = more employees</p>
        </div>
        <div className="flex items-center gap-3">
          {riskLevels.map((l) => (
            <div key={l} className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-sm" style={{ background: riskText(l), opacity: 0.8 }} />
              <span className="text-[10px] font-medium" style={{ color: "rgba(253,251,247,0.35)" }}>{l}</span>
            </div>
          ))}
        </div>
      </div>

      <div ref={gridRef} className="overflow-x-auto">
        <table className="w-full" style={{ borderCollapse: "separate", borderSpacing: "3px" }}>
          <thead>
            <tr>
              <th className="text-left pb-2 pl-1" style={{ width: 110 }}>
                <span className="text-[9px] font-bold uppercase tracking-widest" style={{ color: "rgba(253,251,247,0.2)" }}>Department</span>
              </th>
              {riskLevels.map((l) => (
                <th key={l} className="text-center pb-2">
                  <span className="text-[9px] font-bold uppercase tracking-wider" style={{ color: riskText(l) }}>{l}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {departments.map((dept) => (
              <tr key={dept}>
                <td className="pr-3 py-1">
                  <span className="text-xs font-medium" style={{ color: "rgba(253,251,247,0.45)" }}>{dept}</span>
                </td>
                {riskLevels.map((level) => {
                  const count = data[dept]?.[level] ?? 0;
                  const bg = heatColor(count, level);
                  return (
                    <td key={level} className="py-0.5">
                      <div
                        className="heatmap-cell group relative rounded-lg flex items-center justify-center cursor-default transition-all duration-200 hover:scale-110 hover:z-10"
                        style={{
                          background: bg,
                          border: `1px solid ${count > 0 ? `${riskText(level)}20` : "rgba(255,255,255,0.04)"}`,
                          height: 42,
                          minWidth: 52,
                        }}
                      >
                        <span className="text-sm font-black" style={{ color: count === 0 ? "rgba(255,255,255,0.1)" : riskText(level) }}>
                          {count}
                        </span>
                        {/* Tooltip */}
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1.5 rounded-lg text-[10px] font-medium opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-20"
                          style={{ background: "rgba(8,6,14,0.95)", border: "1px solid rgba(255,255,255,0.1)", color: "#FDFBF7", boxShadow: "0 4px 16px rgba(0,0,0,0.4)" }}>
                          {dept} · {level} · <strong style={{ color: riskText(level) }}>{count}</strong> employees
                        </div>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
