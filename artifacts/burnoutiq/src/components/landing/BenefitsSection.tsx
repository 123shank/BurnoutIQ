import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";

const benefits = [
  {
    metric: "30–60",
    unit: "days",
    label: "Early Detection",
    description: "Identify burnout risk weeks before it becomes a business problem",
    color: "#D4AF37",
    icon: (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        <circle cx="14" cy="14" r="10" stroke="#D4AF37" strokeWidth="1.5"/>
        <path d="M14 8V14L18 17" stroke="#D4AF37" strokeWidth="1.5" strokeLinecap="round"/>
        <path d="M14 4V6M14 22V24M4 14H6M22 14H24" stroke="#D4AF37" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    metric: "25%",
    unit: "decrease",
    label: "Reduced Attrition",
    description: "Proactive intervention prevents the compounding cost of employee turnover",
    color: "#10B981",
    icon: (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        <path d="M6 10L14 18L22 10" stroke="#10B981" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M6 6L14 14L22 6" stroke="#10B981" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.4"/>
      </svg>
    ),
  },
  {
    metric: "+18%",
    unit: "improvement",
    label: "Productivity Gains",
    description: "Healthier teams consistently outperform stressed ones across every metric",
    color: "#3B82F6",
    icon: (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        <path d="M6 22L11 14L16 17L22 8" stroke="#3B82F6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M18 8H22V12" stroke="#3B82F6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
  {
    metric: "40%",
    unit: "faster",
    label: "Decision Velocity",
    description: "AI-ready intelligence eliminates weeks of manual HR analysis and reporting",
    color: "#f3db8f",
    icon: (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        <path d="M8 14H20M16 10L20 14L16 18" stroke="#f3db8f" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <circle cx="14" cy="14" r="10" stroke="#f3db8f" strokeWidth="1.5" opacity="0.4"/>
      </svg>
    ),
  },
];

export function BenefitsSection() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from(".benefit-card", {
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 65%",
        },
        opacity: 0,
        y: 50,
        duration: 1,
        stagger: 0.15,
        ease: "power3.out",
      });

      gsap.from(".benefit-metric", {
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 55%",
        },
        textContent: "0",
        duration: 1.5,
        stagger: 0.2,
        ease: "power2.out",
        snap: { textContent: 1 },
        delay: 0.3,
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const handleEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    gsap.to(e.currentTarget, {
      y: -8,
      duration: 0.35,
      ease: "power2.out",
      boxShadow: `0 30px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)`,
    });
  };

  const handleLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    gsap.to(e.currentTarget, {
      y: 0,
      duration: 0.35,
      ease: "power2.out",
      boxShadow: `0 4px 24px rgba(0,0,0,0.25)`,
    });
  };

  return (
    <section
      ref={containerRef}
      className="relative py-32 overflow-hidden"
      style={{ background: "linear-gradient(180deg, #0a0a0a 0%, #0d0d10 100%)" }}
    >
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-0 right-0 w-[600px] h-[600px] opacity-[0.03]"
          style={{ background: "radial-gradient(circle, #D4AF37, transparent 70%)" }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6">
        <div className="text-center mb-20">
          <p className="uppercase tracking-[0.35em] text-xs text-[#D4AF37] mb-5 font-semibold">
            Business Impact
          </p>
          <h2 className="text-4xl md:text-6xl font-extrabold text-white leading-tight">
            Outcomes That{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#D4AF37] to-[#f3db8f]">
              Move the Needle
            </span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {benefits.map((b) => (
            <div
              key={b.label}
              data-testid={`card-benefit-${b.label.toLowerCase().replace(/\s/g, "-")}`}
              className="benefit-card relative rounded-3xl p-8 cursor-default"
              onMouseEnter={handleEnter}
              onMouseLeave={handleLeave}
              style={{
                background: "rgba(255,255,255,0.025)",
                border: "1px solid rgba(255,255,255,0.07)",
                boxShadow: "0 4px 24px rgba(0,0,0,0.25)",
              }}
            >
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center mb-6"
                style={{ background: `${b.color}12`, border: `1px solid ${b.color}25` }}
              >
                {b.icon}
              </div>

              <div className="mb-1">
                <span
                  className="benefit-metric text-5xl font-black leading-none"
                  style={{ color: b.color, textShadow: `0 0 30px ${b.color}30` }}
                >
                  {b.metric}
                </span>
                <span className="ml-2 text-sm text-white/30 font-medium">{b.unit}</span>
              </div>

              <h3 className="text-sm font-bold text-white uppercase tracking-wider mt-3 mb-3">
                {b.label}
              </h3>
              <p className="text-xs text-white/35 leading-relaxed">{b.description}</p>

              <div
                className="absolute bottom-0 left-6 right-6 h-px"
                style={{ background: `linear-gradient(90deg, transparent, ${b.color}30, transparent)` }}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
