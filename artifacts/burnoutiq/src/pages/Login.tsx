import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import * as THREE from "three";
import gsap from "gsap";
import { login, isAuthenticated } from "@/utils/auth";

export default function Login() {
  const mountRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated()) setLocation("/dashboard");
  }, []);

  // 3-D Globe background
  useEffect(() => {
    if (!mountRef.current) return;
    const W = window.innerWidth, H = window.innerHeight;
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x010103, 0.022);
    const camera = new THREE.PerspectiveCamera(65, W / H, 0.1, 200);
    camera.position.set(0, 0, 22);

    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false }); }
    catch { return; }
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x010103, 1);
    mountRef.current.appendChild(renderer.domElement);

    // Globe
    const globe = new THREE.Mesh(
      new THREE.SphereGeometry(6, 28, 28),
      new THREE.MeshPhysicalMaterial({ color: 0xd4af37, metalness: 0.9, roughness: 0.1, transparent: true, opacity: 0.07 })
    );
    scene.add(globe);
    const globeWire = new THREE.Mesh(
      new THREE.SphereGeometry(6.1, 22, 22),
      new THREE.MeshBasicMaterial({ color: 0xd4af37, wireframe: true, transparent: true, opacity: 0.07 })
    );
    scene.add(globeWire);

    // Orbit rings
    const mkRing = (r: number, c: number, op: number, rx: number, ry: number) => {
      const m = new THREE.Mesh(
        new THREE.TorusGeometry(r, 0.025, 8, 90),
        new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op })
      );
      m.rotation.x = rx; m.rotation.y = ry; return m;
    };
    const r1 = mkRing(8, 0xd4af37, 0.18, Math.PI / 4, 0);
    const r2 = mkRing(10, 0x3b82f6, 0.12, -Math.PI / 5, Math.PI / 8);
    const r3 = mkRing(12, 0x10b981, 0.08, Math.PI / 7, Math.PI / 3);
    scene.add(r1, r2, r3);

    // Star particles
    const mkPts = (n: number, s: number, c: number, sz: number, op: number) => {
      const a = new Float32Array(n * 3).map(() => (Math.random() - 0.5) * s);
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(a, 3));
      return new THREE.Points(g, new THREE.PointsMaterial({ color: c, size: sz, transparent: true, opacity: op, blending: THREE.AdditiveBlending }));
    };
    const p1 = mkPts(2800, 70, 0xd4af37, 0.055, 0.45); scene.add(p1);
    const p2 = mkPts(1200, 80, 0x3b82f6, 0.04, 0.35); scene.add(p2);

    // Lights
    scene.add(new THREE.AmbientLight(0x050510, 1));
    const gl = new THREE.PointLight(0xd4af37, 5, 40); gl.position.set(0, 0, 10); scene.add(gl);
    const bl = new THREE.PointLight(0x3b82f6, 3, 50); bl.position.set(-15, 10, 5); scene.add(bl);

    // Entrance animation
    const ctx = gsap.context(() => {
      gsap.from(cardRef.current, { opacity: 0, y: 40, scale: 0.96, duration: 1.4, delay: 0.3, ease: "power3.out" });
      gsap.from(".login-field", { opacity: 0, y: 20, duration: 0.8, stagger: 0.1, delay: 0.9, ease: "power3.out" });
    });

    let mx = 0, my = 0;
    const onMouse = (e: MouseEvent) => {
      mx = (e.clientX / W - 0.5) * 2;
      my = -(e.clientY / H - 0.5) * 2;
    };
    window.addEventListener("mousemove", onMouse);

    const clock = new THREE.Clock();
    let animId: number;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      globe.rotation.y += 0.003; globe.rotation.x += 0.001;
      globeWire.rotation.y -= 0.002;
      r1.rotation.z += 0.005; r2.rotation.z -= 0.004; r3.rotation.y += 0.003;
      p1.rotation.y = t * 0.012; p2.rotation.y = -t * 0.01;
      gl.intensity = 4.5 + Math.sin(t * 1.6) * 1.5;
      gl.position.x = Math.sin(t * 0.4) * 3; gl.position.y = Math.cos(t * 0.35) * 3;
      camera.position.x += (mx * 1.5 - camera.position.x) * 0.04;
      camera.position.y += (my - camera.position.y) * 0.04;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      const nw = window.innerWidth, nh = window.innerHeight;
      camera.aspect = nw / nh; camera.updateProjectionMatrix(); renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("mousemove", onMouse);
      window.removeEventListener("resize", onResize);
      ctx.revert();
      if (mountRef.current?.contains(renderer.domElement)) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.trim()) { setError("Please enter your email address."); return; }
    if (!email.includes("@")) { setError("Please enter a valid email address."); return; }
    if (!password) { setError("Please enter your password."); return; }

    setLoading(true);
    setTimeout(() => {
      login(email.trim(), remember);
      setLocation("/dashboard");
    }, 1400);
  };

  return (
    <div
      className="relative w-screen min-h-screen overflow-y-auto flex items-center justify-center py-10"
      style={{ background: "#010103" }}
    >
      <div ref={mountRef} className="fixed inset-0 z-0" />
      <div className="fixed inset-0 z-10 pointer-events-none"
        style={{ background: "radial-gradient(ellipse 80% 80% at 50% 50%, transparent 35%, rgba(1,1,3,0.7) 100%)" }} />

      {/* Back button */}
      <button
        onClick={() => setLocation("/")}
        className="fixed top-6 left-8 z-30 flex items-center gap-2 text-sm font-medium transition-colors"
        style={{ color: "rgba(253,251,247,0.35)" }}
        onMouseEnter={(e) => (e.currentTarget.style.color = "rgba(212,175,55,0.9)")}
        onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(253,251,247,0.35)")}
      >
        <svg width="16" height="16" fill="none" viewBox="0 0 16 16">
          <path d="M10 12L6 8l4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        Back
      </button>

      {/* Logo */}
      <div className="fixed top-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-lg flex items-center justify-center"
          style={{ background: "rgba(212,175,55,0.12)", border: "1px solid rgba(212,175,55,0.35)" }}>
          <div className="w-2.5 h-2.5 rounded-full animate-pulse"
            style={{ background: "#D4AF37", boxShadow: "0 0 6px #D4AF37" }} />
        </div>
        <span className="text-base font-black tracking-tight" style={{ color: "#FDFBF7" }}>BurnoutIQ</span>
      </div>

      {/* Card */}
      <div ref={cardRef} className="relative z-20 w-full" style={{ maxWidth: 440, padding: "0 20px" }}>
        <div
          className="rounded-3xl"
          style={{
            background: "rgba(15,12,8,0.82)",
            backdropFilter: "blur(28px)",
            border: "1px solid rgba(212,175,55,0.15)",
            boxShadow: "0 40px 80px rgba(0,0,0,0.6), inset 0 1px 0 rgba(212,175,55,0.1)",
            padding: "36px 32px 32px",
          }}
        >
          {/* Header */}
          <div className="mb-7">
            <h1 className="font-black mb-2 leading-tight"
              style={{ color: "#FDFBF7", fontSize: "1.85rem", letterSpacing: "-0.03em" }}>
              Executive Access
            </h1>
            <p className="text-sm" style={{ color: "rgba(253,251,247,0.35)", lineHeight: 1.6 }}>
              Sign in to access the Intelligence Center.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div className="login-field">
              <label className="block text-xs font-semibold uppercase tracking-[0.15em] mb-2"
                style={{ color: "rgba(253,251,247,0.4)" }}>
                Email Address
              </label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none">
                  <svg width="14" height="14" fill="none" viewBox="0 0 14 14">
                    <path d="M1 3h12M1 3v8h12V3M1 3l6 4.5L13 3" stroke="rgba(212,175,55,0.5)" strokeWidth="1.2" strokeLinecap="round"/>
                  </svg>
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@company.com"
                  autoComplete="email"
                  className="w-full outline-none text-sm font-medium transition-all duration-200"
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(212,175,55,0.18)",
                    borderRadius: "12px",
                    padding: "13px 14px 13px 40px",
                    color: "#FDFBF7",
                  }}
                  onFocus={(e) => (e.currentTarget.style.borderColor = "rgba(212,175,55,0.55)")}
                  onBlur={(e) => (e.currentTarget.style.borderColor = "rgba(212,175,55,0.18)")}
                />
              </div>
            </div>

            {/* Password */}
            <div className="login-field">
              <label className="block text-xs font-semibold uppercase tracking-[0.15em] mb-2"
                style={{ color: "rgba(253,251,247,0.4)" }}>
                Password
              </label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none">
                  <svg width="14" height="15" fill="none" viewBox="0 0 14 15">
                    <rect x="1" y="6" width="12" height="8" rx="2" stroke="rgba(212,175,55,0.5)" strokeWidth="1.2"/>
                    <path d="M4 6V4.5a3 3 0 0 1 6 0V6" stroke="rgba(212,175,55,0.5)" strokeWidth="1.2" strokeLinecap="round"/>
                    <circle cx="7" cy="10" r="1" fill="rgba(212,175,55,0.5)"/>
                  </svg>
                </div>
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  autoComplete="current-password"
                  className="w-full outline-none text-sm font-medium transition-all duration-200"
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(212,175,55,0.18)",
                    borderRadius: "12px",
                    padding: "13px 44px 13px 40px",
                    color: "#FDFBF7",
                  }}
                  onFocus={(e) => (e.currentTarget.style.borderColor = "rgba(212,175,55,0.55)")}
                  onBlur={(e) => (e.currentTarget.style.borderColor = "rgba(212,175,55,0.18)")}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 transition-opacity hover:opacity-80"
                  style={{ color: "rgba(212,175,55,0.45)" }}
                >
                  {showPass ? (
                    <svg width="15" height="15" fill="none" viewBox="0 0 15 15">
                      <path d="M2 2L13 13M6.3 6.4a2 2 0 0 0 2.4 2.3M1 7.5S3.5 3 7.5 3c1 0 2 .3 2.8.8M14 7.5s-1 1.8-2.8 3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
                    </svg>
                  ) : (
                    <svg width="15" height="15" fill="none" viewBox="0 0 15 15">
                      <path d="M1 7.5S3.5 3 7.5 3s6.5 4.5 6.5 4.5-2.5 4.5-6.5 4.5S1 7.5 1 7.5Z" stroke="currentColor" strokeWidth="1.2"/>
                      <circle cx="7.5" cy="7.5" r="1.5" stroke="currentColor" strokeWidth="1.2"/>
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Remember + Forgot */}
            <div className="login-field flex items-center justify-between pt-0.5">
              <label className="flex items-center gap-2.5 cursor-pointer" onClick={() => setRemember(!remember)}>
                <div
                  className="rounded-[5px] flex items-center justify-center transition-all duration-200"
                  style={{
                    width: 18, height: 18,
                    background: remember ? "rgba(212,175,55,0.2)" : "rgba(255,255,255,0.04)",
                    border: `1px solid ${remember ? "rgba(212,175,55,0.6)" : "rgba(212,175,55,0.2)"}`,
                  }}
                >
                  {remember && (
                    <svg width="10" height="8" fill="none" viewBox="0 0 10 8">
                      <path d="M1 4L4 7L9 1" stroke="#D4AF37" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </div>
                <span className="text-xs font-medium" style={{ color: "rgba(253,251,247,0.4)" }}>Remember me</span>
              </label>
              <button
                type="button"
                className="text-xs font-medium transition-colors"
                style={{ color: "rgba(212,175,55,0.6)" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "rgba(212,175,55,1)")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(212,175,55,0.6)")}
              >
                Forgot password?
              </button>
            </div>

            {/* Error */}
            {error && (
              <div
                className="text-xs rounded-xl px-4 py-3 font-medium"
                style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.22)", color: "#fca5a5" }}
              >
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="login-field w-full font-bold text-sm transition-all duration-300 hover:scale-[1.02] active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed"
              style={{
                background: loading
                  ? "rgba(212,175,55,0.6)"
                  : "linear-gradient(135deg, #D4AF37 0%, #ebd074 100%)",
                color: "#0a0a0a",
                padding: "15px",
                borderRadius: "14px",
                marginTop: "6px",
                letterSpacing: "0.03em",
                boxShadow: loading ? "none" : "0 0 30px rgba(212,175,55,0.28)",
              }}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2.5">
                  <svg className="animate-spin" width="16" height="16" fill="none" viewBox="0 0 16 16">
                    <circle cx="8" cy="8" r="6" stroke="rgba(0,0,0,0.25)" strokeWidth="2"/>
                    <path d="M8 2a6 6 0 0 1 6 6" stroke="#0a0a0a" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                  Authenticating…
                </span>
              ) : (
                "Access Intelligence Center"
              )}
            </button>
          </form>

          {/* Demo hint */}
          <div className="mt-5 pt-4" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
            <p className="text-center text-xs" style={{ color: "rgba(253,251,247,0.2)" }}>
              Demo: use any email and any password
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
