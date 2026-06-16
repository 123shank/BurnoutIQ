import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";

const steps = [
  { number: "01", title: "HRMS Export", description: "Drag and drop CSV, Excel, or PDF workforce data" },
  { number: "02", title: "Data Processing", description: "Auto-cleanup, normalization, and schema validation" },
  { number: "03", title: "AI Analysis", description: "XGBoost and Random Forest ML model inference" },
  { number: "04", title: "Burnout Prediction", description: "Risk scores with confidence intervals per employee" },
  { number: "05", title: "Executive Intelligence", description: "Dashboards, reports, and actionable insights" },
];

export function SolutionSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".solution-step", {
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 65%",
          end: "bottom 40%",
          scrub: 1,
        },
        opacity: 0,
        y: 60,
        stagger: 0.15,
        ease: "power3.out",
      });

      gsap.fromTo(
        lineRef.current,
        { scaleX: 0 },
        {
          scaleX: 1,
          transformOrigin: "left center",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 60%",
            end: "center 50%",
            scrub: 1,
          },
          ease: "none",
        }
      );

      gsap.from(".solution-connector", {
        width: 0,
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 60%",
          end: "center 40%",
          scrub: 1,
        },
        stagger: 0.1,
        ease: "none",
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      id="solution"
      className="relative py-32 overflow-hidden"
      style={{ background: "linear-gradient(180deg, #0a0a0a 0%, #0f0d07 50%, #0a0a0a 100%)" }}
    >
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] rounded-full opacity-5"
          style={{ background: "radial-gradient(circle, #D4AF37 0%, transparent 70%)" }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6">
        <div className="text-center mb-24">
          <p className="uppercase tracking-[0.35em] text-xs text-[#D4AF37] mb-5 font-semibold">
            How It Works
          </p>
          <h2 className="text-4xl md:text-6xl font-extrabold text-white leading-tight">
            From Raw Data to<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#D4AF37] to-[#f3db8f]">
              Predictive Intelligence
            </span>
          </h2>
        </div>

        <div className="relative">
          <div
            ref={lineRef}
            className="hidden lg:block absolute top-[52px] left-[10%] right-[10%] h-px"
            style={{ background: "linear-gradient(90deg, transparent, #D4AF37 20%, #3B82F6 80%, transparent)", transformOrigin: "left center" }}
          />

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-10 lg:gap-6">
            {steps.map((step, i) => (
              <div key={step.number} className="solution-step flex flex-col items-center text-center group">
                <div className="relative mb-8">
                  <div
                    className="w-[104px] h-[104px] rounded-full flex items-center justify-center border transition-all duration-500 group-hover:scale-110"
                    style={{
                      background: "rgba(212,175,55,0.07)",
                      borderColor: "rgba(212,175,55,0.3)",
                      boxShadow: "0 0 40px rgba(212,175,55,0.08)",
                    }}
                  >
                    <span
                      className="text-2xl font-black"
                      style={{ color: "#D4AF37" }}
                    >
                      {step.number}
                    </span>
                  </div>
                  <div
                    className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-px h-8 opacity-50"
                    style={{ background: "linear-gradient(to bottom, #D4AF37, transparent)" }}
                  />
                </div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
                  {step.title}
                </h3>
                <p className="text-xs text-white/40 leading-relaxed max-w-[160px]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
