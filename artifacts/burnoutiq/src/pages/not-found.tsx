import { useLocation } from "wouter";

export default function NotFound() {
  const [, setLocation] = useLocation();
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center"
      style={{ background: "linear-gradient(135deg, #060609 0%, #080812 100%)", color: "#FDFBF7", fontFamily: "Inter, sans-serif" }}
    >
      {/* Logo */}
      <div className="flex items-center gap-2.5 mb-12">
        <div className="w-8 h-8 rounded-xl flex items-center justify-center"
          style={{ background: "rgba(212,175,55,0.12)", border: "1px solid rgba(212,175,55,0.35)" }}>
          <div className="w-3 h-3 rounded-full" style={{ background: "#D4AF37", boxShadow: "0 0 8px #D4AF37" }} />
        </div>
        <span className="text-lg font-black tracking-tight">BurnoutIQ</span>
      </div>

      {/* 404 */}
      <div className="text-center mb-8">
        <div
          className="text-[120px] font-black leading-none mb-4"
          style={{ color: "rgba(212,175,55,0.15)", letterSpacing: "-0.05em" }}
        >
          404
        </div>
        <h1 className="text-2xl font-black mb-3" style={{ letterSpacing: "-0.03em" }}>Page Not Found</h1>
        <p className="text-sm max-w-sm mx-auto" style={{ color: "rgba(253,251,247,0.35)", lineHeight: 1.7 }}>
          The page you're looking for doesn't exist or has been moved.
        </p>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={() => setLocation("/")}
          className="font-bold text-sm px-6 py-3 rounded-2xl transition-all duration-200 hover:scale-105"
          style={{
            background: "linear-gradient(135deg, #D4AF37 0%, #ebd074 100%)",
            color: "#0a0a0a",
            boxShadow: "0 0 24px rgba(212,175,55,0.2)",
          }}
        >
          Go to Home
        </button>
        <button
          onClick={() => setLocation("/dashboard")}
          className="font-semibold text-sm px-6 py-3 rounded-2xl transition-all duration-200 hover:scale-105"
          style={{
            background: "rgba(255,255,255,0.05)",
            color: "rgba(253,251,247,0.6)",
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          Dashboard
        </button>
      </div>
    </div>
  );
}
