import React, { useRef, useState, useEffect } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";

type Phase = "idle" | "processing" | "done";

const results = [
  { label: "Total Employees", value: "1,247", color: "#E5E8EC" },
  { label: "High Risk", value: "89 (7.1%)", color: "#EF4444" },
  { label: "Company Health Score", value: "78 / 100", color: "#D4AF37" },
  { label: "Prediction Accuracy", value: "94%", color: "#10B981" },
];

export function DemoSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!containerRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from(cardRef.current, {
        scrollTrigger: { trigger: containerRef.current, start: "top 65%" },
        opacity: 0,
        y: 60,
        duration: 1.4,
        ease: "power3.out",
      });
    }, containerRef);
    return () => ctx.revert();
  }, []);

  const handleMouseEnter = () => {
    if (!cardRef.current) return;
    gsap.to(cardRef.current, {
      y: -10,
      boxShadow: "0 40px 80px rgba(212,175,55,0.15), 0 0 0 1px rgba(212,175,55,0.2)",
      duration: 0.4,
      ease: "power2.out",
    });
  };

  const handleMouseLeave = () => {
    if (!cardRef.current) return;
    gsap.to(cardRef.current, {
      y: 0,
      boxShadow: "0 20px 60px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.06)",
      duration: 0.4,
      ease: "power2.out",
    });
  };

  const runDemo = () => {
    if (phase !== "idle") return;
    setPhase("processing");
    setProgress(0);

    const tween = { val: 0 };
    gsap.to(tween, {
      val: 100,
      duration: 3,
      ease: "power1.inOut",
      onUpdate() {
        setProgress(Math.round(tween.val));
      },
      onComplete() {
        setPhase("done");
      },
    });
  };

  const reset = () => {
    setPhase("idle");
    setProgress(0);
  };

  return (
    <section
      ref={containerRef}
      id="demo"
      className="relative py-32 overflow-hidden"
      style={{ background: "linear-gradient(180deg, #060608 0%, #0a0a0a 100%)" }}
    >
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px]"
          style={{ background: "radial-gradient(ellipse at center bottom, rgba(212,175,55,0.05) 0%, transparent 70%)" }}
        />
      </div>

      <div className="relative z-10 max-w-3xl mx-auto px-6">
        <div className="text-center mb-16">
          <p className="uppercase tracking-[0.35em] text-xs text-[#D4AF37] mb-5 font-semibold">
            Interactive Demo
          </p>
          <h2 className="text-4xl md:text-5xl font-extrabold text-white leading-tight">
            See the Platform<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#D4AF37] to-[#f3db8f]">
              in Action
            </span>
          </h2>
        </div>

        <div
          ref={cardRef}
          className="rounded-3xl p-10 relative"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          style={{
            background: "rgba(253,251,247,0.04)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            border: "1px solid rgba(255,255,255,0.06)",
            boxShadow: "0 20px 60px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.06)",
          }}
        >
          {phase === "idle" && (
            <div className="flex flex-col items-center text-center gap-8">
              <div
                className="w-20 h-20 rounded-2xl flex items-center justify-center border"
                style={{
                  background: "rgba(212,175,55,0.08)",
                  borderColor: "rgba(212,175,55,0.25)",
                }}
              >
                <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                  <path d="M16 4L16 22M16 22L10 16M16 22L22 16" stroke="#D4AF37" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M6 26H26" stroke="#D4AF37" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white mb-3">Analyze Sample Workforce Data</h3>
                <p className="text-sm text-white/40 max-w-md">
                  Load a pre-built dataset of 1,247 employees and watch the AI engine analyze burnout risk across all departments in real time.
                </p>
              </div>
              <button
                data-testid="button-run-demo"
                onClick={runDemo}
                className="px-10 py-4 font-bold rounded-full text-black transition-all duration-300 hover:scale-105"
                style={{
                  background: "linear-gradient(135deg, #D4AF37 0%, #ebd074 100%)",
                  boxShadow: "0 0 30px rgba(212,175,55,0.3)",
                }}
              >
                Run Analysis on Sample Data
              </button>
            </div>
          )}

          {phase === "processing" && (
            <div className="flex flex-col items-center gap-8">
              <div className="relative w-16 h-16">
                <div
                  className="absolute inset-0 rounded-full border-4 border-t-[#D4AF37] border-r-[#D4AF37] border-b-transparent border-l-transparent animate-spin"
                />
                <div
                  className="absolute inset-2 rounded-full border-2 border-t-transparent border-r-transparent border-b-[#3B82F6] border-l-[#3B82F6]"
                  style={{ animation: "spin 1.5s linear infinite reverse" }}
                />
              </div>
              <div className="w-full">
                <div className="flex justify-between text-xs text-white/40 mb-3">
                  <span>Analyzing workforce patterns...</span>
                  <span>{progress}%</span>
                </div>
                <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
                  <div
                    className="h-full rounded-full transition-none"
                    style={{
                      width: `${progress}%`,
                      background: "linear-gradient(90deg, #D4AF37, #3B82F6)",
                    }}
                  />
                </div>
                <div className="mt-4 text-xs text-white/25 text-center">
                  {progress < 30 ? "Loading HRMS export data..." : progress < 60 ? "Running XGBoost inference..." : progress < 90 ? "Generating risk scores..." : "Finalizing report..."}
                </div>
              </div>
            </div>
          )}

          {phase === "done" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-lg font-bold text-white">Analysis Complete</h3>
                <button
                  data-testid="button-reset-demo"
                  onClick={reset}
                  className="text-xs text-white/30 hover:text-white/60 transition-colors border border-white/10 rounded-full px-4 py-2"
                >
                  Reset
                </button>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {results.map((r, i) => (
                  <div
                    key={r.label}
                    className="p-5 rounded-2xl border"
                    style={{
                      background: "rgba(255,255,255,0.03)",
                      borderColor: "rgba(255,255,255,0.07)",
                      animationDelay: `${i * 0.1}s`,
                    }}
                  >
                    <div className="text-2xl font-black mb-1" style={{ color: r.color }}>
                      {r.value}
                    </div>
                    <div className="text-xs text-white/40">{r.label}</div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-white/20 text-center pt-2">
                Risk indicators only. Validate with HR professionals before any decisions.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
