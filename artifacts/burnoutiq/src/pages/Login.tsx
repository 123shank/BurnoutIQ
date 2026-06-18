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

  // GSAP entrance — always runs, independent of WebGL
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, y: 32, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 1.1, delay: 0.15, ease: "power3.out" }
      );
    });
    return () => ctx.revert();
  }, []);

  // 3-D Globe background — optional, degrades gracefully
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

    // Globe mesh + wireframe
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

    // Particles
    const mkPts = (n: number, s: number, c: number, sz: number, op: number) => {
      const a = new Float32Array(n * 3).map(() => (Math.random() - 0.5) * s);
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(a, 3));
      return new THREE.Points(g, new THREE.PointsMaterial({ color: c, size: sz, transparent: true, opacity: op, blending: THREE.AdditiveBlending }));
    };
    const p1 = mkPts(2800, 70, 0xd4af37, 0.055, 0.45); scene.add(p1);
    const p2 = mkPts(1200, 80, 0x3b82f6, 0.04, 0.35); scene.add(p2);

    scene.add(new THREE.AmbientLight(0x050510, 1));
    const gl = new THREE.PointLight(0xd4af37, 5, 40); gl.position.set(0, 0, 10); scene.add(gl);
    const bl = new THREE.PointLight(0x3b82f6, 3, 50); bl.position.set(-15, 10, 5); scene.add(bl);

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
    <div className="relative w-screen min-h-screen overflow-y-auto flex items-center justify-center py-10"
      style={{ background: "#010103" }}>
      <div ref={mountRef} className="fixed inset-0 z-0" />
      <div className="fixed inset-0 z-10 pointer-events-none"
        style={{ background: "radial-gradient(ellipse 80% 80% at 50% 50%, transparent 35%, rgba(1,1,3,0.75) 100%)" }} />

      {/* Back */}
      <button onClick={() => setLocation("/")}
        className="fixed top-5 left-6 z-30 flex items-center gap-1.5 text-xs font-medium transition-colors"
        style={{ color: "rgba(253,251,247,0.3)" }}
        onMouseEnter={(e) => (e.currentTarget.style.color = "rgba(212,175,55,0.9)")}
        onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(253,251,247,0.3)")}>
        <svg width="14" height="14" fill="none" viewBox="0 0 14 14">
          <path d="M9 11L5 7l4-4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        Back
      </button>

      {/* Logo */}
      <div className="fixed top-5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2">
        <div className="w-6 h-6 rounded-lg flex items-center justify-center"
          style={{ background: "rgba(212,175,55,0.12)", border: "1px solid rgba(212,175,55,0.35)" }}>
          <div className="w-2 h-2 rounded-full animate-pulse"
            style={{ background: "#D4AF37", boxShadow: "0 0 5px #D4AF37" }} />
        </div>
        <span className="text-sm font-black tracking-tight" style={{ color: "#FDFBF7" }}>BurnoutIQ</span>
      </div>

      {/* Card */}
      <div ref={cardRef} className="relative z-20 w-full" style={{ maxWidth: 420, padding: "0 16px" }}>
        <div className="rounded-2xl"
          style={{
            background: "rgba(14,11,7,0.88)",
            backdropFilter: "blur(28px)",
            border: "1px solid rgba(212,175,55,0.14)",
            boxShadow: "0 32px 72px rgba(0,0,0,0.65), inset 0 1px 0 rgba(212,175,55,0.08)",
            padding: "32px 28px 28px",
          }}>

          {/* Title */}
          <div className="mb-6">
            <h1 className="font-black mb-1.5 leading-tight"
              style={{ color: "#FDFBF7", fontSize: "1.75rem", letterSpacing: "-0.03em" }}>
              Executive Access
            </h1>
            <p className="text-xs" style={{ color: "rgba(253,251,247,0.35)", lineHeight: 1.6 }}>
              Sign in to access the Intelligence Center.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Email */}
            <div className="mb-4">
              <label className="block text-[10px] font-bold uppercase tracking-[0.15em] mb-1.5"
                style={{ color: "rgba(253,251,247,0.38)" }}>Email Address</label>
              <div className="relative">
                <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" width="13" height="13" fill="none" viewBox="0 0 13 13">
                  <path d="M1 3h11M1 3v7h11V3M1 3l5.5 4L12 3" stroke="rgba(212,175,55,0.5)" strokeWidth="1.1" strokeLinecap="round"/>
                </svg>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@company.com" autoComplete="email"
                  className="w-full outline-none text-sm font-medium"
                  style={{ background: "rgba(255,255,255,0.045)", border: "1px solid rgba(212,175,55,0.18)", borderRadius: "10px", padding: "11px 12px 11px 36px", color: "#FDFBF7" }}
                  onFocus={(e) => (e.currentTarget.style.borderColor = "rgba(212,175,55,0.55)")}
                  onBlur={(e) => (e.currentTarget.style.borderColor = "rgba(212,175,55,0.18)")} />
              </div>
            </div>

            {/* Password */}
            <div className="mb-4">
              <label className="block text-[10px] font-bold uppercase tracking-[0.15em] mb-1.5"
                style={{ color: "rgba(253,251,247,0.38)" }}>Password</label>
              <div className="relative">
                <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" width="13" height="14" fill="none" viewBox="0 0 13 14">
                  <rect x="1" y="5.5" width="11" height="7.5" rx="2" stroke="rgba(212,175,55,0.5)" strokeWidth="1.1"/>
                  <path d="M3.5 5.5V4A3 3 0 0 1 9.5 4v1.5" stroke="rgba(212,175,55,0.5)" strokeWidth="1.1" strokeLinecap="round"/>
                  <circle cx="6.5" cy="9.5" r="1" fill="rgba(212,175,55,0.5)"/>
                </svg>
                <input type={showPass ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••" autoComplete="current-password"
                  className="w-full outline-none text-sm font-medium"
                  style={{ background: "rgba(255,255,255,0.045)", border: "1px solid rgba(212,175,55,0.18)", borderRadius: "10px", padding: "11px 40px 11px 36px", color: "#FDFBF7" }}
                  onFocus={(e) => (e.currentTarget.style.borderColor = "rgba(212,175,55,0.55)")}
                  onBlur={(e) => (e.currentTarget.style.borderColor = "rgba(212,175,55,0.18)")} />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 opacity-50 hover:opacity-90 transition-opacity"
                  style={{ color: "#D4AF37" }}>
                  {showPass
                    ? <svg width="14" height="14" fill="none" viewBox="0 0 14 14"><path d="M2 2L12 12M5.8 5.9a2 2 0 0 0 2.3 2.2M1 7S3.2 3 7 3c.9 0 1.8.3 2.6.7M13 7s-.9 1.7-2.6 2.8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg>
                    : <svg width="14" height="14" fill="none" viewBox="0 0 14 14"><path d="M1 7S3.2 3 7 3s6 4 6 4-2.2 4-6 4-6-4-6-4Z" stroke="currentColor" strokeWidth="1.2"/><circle cx="7" cy="7" r="1.5" stroke="currentColor" strokeWidth="1.2"/></svg>
                  }
                </button>
              </div>
            </div>

            {/* Remember + Forgot */}
            <div className="flex items-center justify-between mb-5">
              <label className="flex items-center gap-2 cursor-pointer" onClick={() => setRemember(!remember)}>
                <div className="rounded-md flex items-center justify-center transition-all"
                  style={{ width: 16, height: 16, background: remember ? "rgba(212,175,55,0.2)" : "rgba(255,255,255,0.04)", border: `1px solid ${remember ? "rgba(212,175,55,0.6)" : "rgba(212,175,55,0.2)"}` }}>
                  {remember && <svg width="9" height="7" fill="none" viewBox="0 0 9 7"><path d="M1 3.5L3.5 6L8 1" stroke="#D4AF37" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                </div>
                <span className="text-xs" style={{ color: "rgba(253,251,247,0.38)" }}>Remember me</span>
              </label>
              <button type="button" className="text-xs transition-colors"
                style={{ color: "rgba(212,175,55,0.6)" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#D4AF37")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(212,175,55,0.6)")}>
                Forgot password?
              </button>
            </div>

            {/* Error */}
            {error && (
              <div className="mb-4 text-xs rounded-xl px-4 py-3"
                style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", color: "#fca5a5" }}>
                {error}
              </div>
            )}

            {/* ── SIGN IN BUTTON ── always visible ── */}
            <button type="submit" disabled={loading}
              className="w-full font-bold text-sm transition-all duration-200 hover:scale-[1.02] active:scale-[0.99] disabled:opacity-60"
              style={{
                background: "linear-gradient(135deg, #D4AF37 0%, #ebd074 100%)",
                color: "#0a0a0a",
                padding: "14px",
                borderRadius: "12px",
                letterSpacing: "0.04em",
                boxShadow: "0 0 28px rgba(212,175,55,0.3)",
                cursor: loading ? "not-allowed" : "pointer",
              }}>
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin" width="15" height="15" fill="none" viewBox="0 0 15 15">
                    <circle cx="7.5" cy="7.5" r="5.5" stroke="rgba(0,0,0,0.2)" strokeWidth="2"/>
                    <path d="M7.5 2a5.5 5.5 0 0 1 5.5 5.5" stroke="#0a0a0a" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                  Authenticating…
                </span>
              ) : "Sign In"}
            </button>
          </form>

          {/* Demo hint */}
          <p className="mt-5 text-center text-[11px]" style={{ color: "rgba(253,251,247,0.2)" }}>
            Demo — use any email and any password
          </p>
        </div>
      </div>
    </div>
  );
}
