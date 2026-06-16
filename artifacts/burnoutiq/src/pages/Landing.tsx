import { useEffect, useRef } from "react";
import { useLocation } from "wouter";
import * as THREE from "three";
import gsap from "gsap";

export default function Landing() {
  const mountRef = useRef<HTMLDivElement>(null);
  const uiRef = useRef<HTMLDivElement>(null);
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!mountRef.current) return;
    const W = window.innerWidth, H = window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(58, W / H, 0.1, 400);
    camera.position.set(0, 0, 32);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    } catch { return; }
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x050508, 1);
    mountRef.current.appendChild(renderer.domElement);

    // ── Background grid ────────────────────────────────────────────────
    const gridPoints: THREE.Vector3[] = [];
    const gridSize = 60, gridStep = 4;
    for (let x = -gridSize; x <= gridSize; x += gridStep) {
      gridPoints.push(new THREE.Vector3(x, -gridSize, -30));
      gridPoints.push(new THREE.Vector3(x, gridSize, -30));
    }
    for (let y = -gridSize; y <= gridSize; y += gridStep) {
      gridPoints.push(new THREE.Vector3(-gridSize, y, -30));
      gridPoints.push(new THREE.Vector3(gridSize, y, -30));
    }
    const gridGeo = new THREE.BufferGeometry().setFromPoints(gridPoints);
    const gridMat = new THREE.LineBasicMaterial({ color: 0x1a2a4a, transparent: true, opacity: 0.35 });
    scene.add(new THREE.LineSegments(gridGeo, gridMat));

    // ── Crystalline core ───────────────────────────────────────────────
    const coreGeo = new THREE.IcosahedronGeometry(5, 2);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0xd4af37,
      emissive: 0x7a5c00,
      emissiveIntensity: 0.5,
      metalness: 1.0,
      roughness: 0.04,
      transparent: true,
      opacity: 0.82,
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    scene.add(core);

    // ── Outer geodesic shell ───────────────────────────────────────────
    const shellGeo = new THREE.IcosahedronGeometry(5.6, 1);
    const shellMat = new THREE.MeshBasicMaterial({ color: 0xd4af37, wireframe: true, transparent: true, opacity: 0.08 });
    const shell = new THREE.Mesh(shellGeo, shellMat);
    scene.add(shell);

    // ── Second outer shell ─────────────────────────────────────────────
    const shell2Geo = new THREE.IcosahedronGeometry(7.2, 1);
    const shell2Mat = new THREE.MeshBasicMaterial({ color: 0x3b82f6, wireframe: true, transparent: true, opacity: 0.045 });
    const shell2 = new THREE.Mesh(shell2Geo, shell2Mat);
    scene.add(shell2);

    // ── Glowing orbit rings ────────────────────────────────────────────
    const makeRing = (r: number, tube: number, color: number, op: number, rx: number, rz: number) => {
      const g = new THREE.TorusGeometry(r, tube, 6, 120);
      const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op });
      const mesh = new THREE.Mesh(g, m);
      mesh.rotation.x = rx; mesh.rotation.z = rz;
      return mesh;
    };
    const ring1 = makeRing(8.5, 0.03, 0xd4af37, 0.22, Math.PI / 3.5, 0);
    const ring2 = makeRing(10.5, 0.02, 0x3b82f6, 0.15, -Math.PI / 5, Math.PI / 9);
    const ring3 = makeRing(12.8, 0.015, 0x10b981, 0.1, Math.PI / 7, -Math.PI / 6);
    scene.add(ring1, ring2, ring3);

    // ── Data nodes orbiting the core ───────────────────────────────────
    const nodeGroup = new THREE.Group();
    const nodeColors = [0xd4af37, 0x3b82f6, 0x10b981, 0xef4444, 0xf59e0b];
    const nodes: { mesh: THREE.Mesh; speed: number; axis: THREE.Vector3; phase: number }[] = [];
    for (let i = 0; i < 28; i++) {
      const phi = Math.acos(2 * Math.random() - 1);
      const theta = Math.random() * Math.PI * 2;
      const r = 11 + Math.random() * 7;
      const geo = new THREE.SphereGeometry(0.1 + Math.random() * 0.08, 8, 8);
      const mat = new THREE.MeshBasicMaterial({ color: nodeColors[i % nodeColors.length], transparent: true, opacity: 0.75 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(r * Math.sin(phi) * Math.cos(theta), r * Math.sin(phi) * Math.sin(theta), r * Math.cos(phi));
      nodes.push({ mesh, speed: 0.05 + Math.random() * 0.08, axis: new THREE.Vector3(Math.random(), Math.random(), Math.random()).normalize(), phase: Math.random() * Math.PI * 2 });
      nodeGroup.add(mesh);
    }
    scene.add(nodeGroup);

    // ── Connection lines ───────────────────────────────────────────────
    const lineGroup = new THREE.Group();
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const d = nodes[i].mesh.position.distanceTo(nodes[j].mesh.position);
        if (d < 8) {
          const pts = [nodes[i].mesh.position.clone(), nodes[j].mesh.position.clone()];
          const geo = new THREE.BufferGeometry().setFromPoints(pts);
          const mat = new THREE.LineBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.07 });
          lineGroup.add(new THREE.Line(geo, mat));
        }
      }
    }
    scene.add(lineGroup);

    // ── Particle fields ────────────────────────────────────────────────
    const mkParticles = (count: number, spread: number, color: number, size: number, opacity: number) => {
      const arr = new Float32Array(count * 3);
      for (let i = 0; i < count * 3; i++) arr[i] = (Math.random() - 0.5) * spread;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(arr, 3));
      const mat = new THREE.PointsMaterial({ color, size, transparent: true, opacity, blending: THREE.AdditiveBlending, sizeAttenuation: true });
      return new THREE.Points(geo, mat);
    };
    const goldPts = mkParticles(4000, 90, 0xd4af37, 0.055, 0.55);
    const bluePts = mkParticles(2000, 100, 0x3b82f6, 0.04, 0.38);
    const whitePts = mkParticles(1200, 70, 0xffffff, 0.03, 0.2);
    scene.add(goldPts, bluePts, whitePts);

    // ── Ambient floating data-stream lines ─────────────────────────────
    for (let i = 0; i < 14; i++) {
      const len = 6 + Math.random() * 10;
      const x = (Math.random() - 0.5) * 60;
      const y = (Math.random() - 0.5) * 40;
      const z = -20 - Math.random() * 15;
      const pts = [new THREE.Vector3(x, y, z), new THREE.Vector3(x + len, y + Math.random() * 2, z)];
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const color = Math.random() > 0.5 ? 0xd4af37 : 0x3b82f6;
      const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.06 + Math.random() * 0.08 });
      scene.add(new THREE.Line(geo, mat));
    }

    // ── Lights ─────────────────────────────────────────────────────────
    scene.add(new THREE.AmbientLight(0x080818, 1));
    const gLight = new THREE.PointLight(0xd4af37, 5, 35);
    gLight.position.set(0, 0, 10);
    scene.add(gLight);
    const bLight = new THREE.PointLight(0x3b82f6, 3, 50);
    bLight.position.set(-15, 10, 5);
    scene.add(bLight);
    const eLight = new THREE.PointLight(0x10b981, 2, 40);
    eLight.position.set(12, -10, 0);
    scene.add(eLight);

    // ── GSAP anims ─────────────────────────────────────────────────────
    gsap.to(core.scale, { x: 1.1, y: 1.1, z: 1.1, duration: 2.5, repeat: -1, yoyo: true, ease: "sine.inOut" });
    gsap.to(coreMat, { emissiveIntensity: 0.9, duration: 2.5, repeat: -1, yoyo: true, ease: "sine.inOut" });

    const ctx = gsap.context(() => {
      gsap.from(".ui-brand", { opacity: 0, x: -24, duration: 1.1, delay: 0.3, ease: "power3.out" });
      gsap.from(".ui-headline", { opacity: 0, y: 32, duration: 1.3, delay: 0.65, ease: "power4.out" });
      gsap.from(".ui-sub", { opacity: 0, y: 16, duration: 1, delay: 1.1, ease: "power3.out" });
      gsap.from(".ui-cta", { opacity: 0, y: 16, stagger: 0.12, duration: 0.9, delay: 1.4, ease: "back.out(1.4)" });
      gsap.from(".ui-card", { opacity: 0, scale: 0.9, stagger: 0.1, duration: 0.9, delay: 1.7, ease: "back.out(1.2)" });
      gsap.from(".ui-metric", { opacity: 0, y: 12, stagger: 0.08, duration: 0.8, delay: 2.0, ease: "power3.out" });
    }, uiRef);

    // ── Mouse parallax ─────────────────────────────────────────────────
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

      camera.position.x += (mx * 2.5 - camera.position.x) * 0.035;
      camera.position.y += (my * 1.8 - camera.position.y) * 0.035;
      camera.lookAt(0, 0, 0);

      core.rotation.y += 0.003;
      core.rotation.x = Math.sin(t * 0.25) * 0.12;
      shell.rotation.y -= 0.0025;
      shell.rotation.z = Math.sin(t * 0.18) * 0.08;
      shell2.rotation.y += 0.002;
      shell2.rotation.x = Math.cos(t * 0.15) * 0.06;

      ring1.rotation.z += 0.007;
      ring2.rotation.z -= 0.005;
      ring3.rotation.y += 0.004;

      nodeGroup.rotation.y = t * 0.05;
      lineGroup.rotation.y = t * 0.05;

      // Twinkling nodes
      nodes.forEach((n, i) => {
        const mat = n.mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = 0.35 + 0.55 * Math.abs(Math.sin(t * 0.7 + i * 0.5));
      });

      goldPts.rotation.y = t * 0.011;
      goldPts.rotation.x = t * 0.006;
      bluePts.rotation.y = -t * 0.009;
      whitePts.rotation.z = t * 0.005;

      gLight.intensity = 4 + Math.sin(t * 1.8) * 1.6;
      gLight.position.set(Math.sin(t * 0.4) * 4, Math.cos(t * 0.35) * 4, 10);
      bLight.intensity = 2.5 + Math.sin(t * 1.2 + 1) * 0.8;

      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      const nw = window.innerWidth, nh = window.innerHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("mousemove", onMouse);
      window.removeEventListener("resize", onResize);
      ctx.revert();
      if (mountRef.current?.contains(renderer.domElement)) mountRef.current.removeChild(renderer.domElement);
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden select-none" style={{ background: "#050508" }}>
      {/* ── Canvas ── */}
      <div ref={mountRef} className="absolute inset-0 z-0" />

      {/* ── Vignette ── */}
      <div className="absolute inset-0 z-10 pointer-events-none" style={{
        background: "radial-gradient(ellipse 75% 70% at 50% 50%, transparent 30%, rgba(5,5,8,0.62) 100%)"
      }} />

      {/* ── UI layer ── */}
      <div ref={uiRef} className="absolute inset-0 z-20 pointer-events-none">

        {/* ─── TOP-LEFT: brand + headline ─── */}
        <div className="absolute top-8 left-8 md:top-10 md:left-12 pointer-events-auto" style={{ maxWidth: 420 }}>
          {/* Brand */}
          <div className="ui-brand flex items-center gap-2.5 mb-7">
            <div className="w-6 h-6 rounded-md flex items-center justify-center"
              style={{ background: "rgba(212,175,55,0.12)", border: "1px solid rgba(212,175,55,0.35)" }}>
              <div className="w-2 h-2 rounded-full animate-pulse"
                style={{ background: "#D4AF37", boxShadow: "0 0 6px #D4AF37" }} />
            </div>
            <span className="text-sm font-bold tracking-tight" style={{ color: "rgba(253,251,247,0.75)", letterSpacing: "-0.01em" }}>
              BurnoutIQ
            </span>
            <div className="ml-2 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-widest"
              style={{ background: "rgba(212,175,55,0.1)", border: "1px solid rgba(212,175,55,0.22)", color: "rgba(212,175,55,0.8)" }}>
              Enterprise
            </div>
          </div>

          {/* Headline */}
          <h1 className="ui-headline font-black leading-[1.02] mb-4"
            style={{ fontSize: "clamp(2rem, 3.8vw, 3.4rem)", color: "#FDFBF7", letterSpacing: "-0.035em" }}>
            Predict burnout.<br />
            <span style={{
              color: "transparent",
              backgroundImage: "linear-gradient(120deg, #D4AF37 0%, #f0d878 55%, #c9a227 100%)",
              WebkitBackgroundClip: "text", backgroundClip: "text"
            }}>Before it happens.</span>
          </h1>

          {/* Sub */}
          <p className="ui-sub mb-8 font-light"
            style={{ color: "rgba(253,251,247,0.38)", fontSize: "0.95rem", lineHeight: 1.7, maxWidth: 340 }}>
            Enterprise AI that reads 50+ behavioral signals and alerts you 30–60 days early.
          </p>

          {/* CTAs */}
          <div className="flex items-center gap-3">
            <button
              data-testid="button-get-started"
              className="ui-cta font-bold text-sm transition-all duration-300 hover:scale-105 hover:brightness-110"
              onClick={() => setLocation("/login")}
              style={{
                background: "linear-gradient(135deg, #D4AF37 0%, #ebd074 100%)",
                color: "#0a0a0a", padding: "12px 28px", borderRadius: "100px",
                letterSpacing: "0.02em",
                boxShadow: "0 0 32px rgba(212,175,55,0.3), 0 6px 20px rgba(212,175,55,0.18)",
              }}>
              Get Started
            </button>
            <button
              data-testid="button-sign-in"
              className="ui-cta font-medium text-sm transition-all duration-300 hover:scale-105"
              onClick={() => setLocation("/login")}
              style={{
                background: "rgba(255,255,255,0.04)", color: "rgba(253,251,247,0.6)",
                padding: "12px 24px", borderRadius: "100px",
                border: "1px solid rgba(255,255,255,0.1)",
                backdropFilter: "blur(12px)",
              }}>
              Sign In
            </button>
          </div>
        </div>

        {/* ─── BOTTOM-LEFT: metrics ─── */}
        <div className="absolute bottom-10 left-8 md:left-12 flex items-end gap-8 pointer-events-none">
          {[
            { value: "94%", label: "Accuracy" },
            { value: "50+", label: "Signals" },
            { value: "30d", label: "Early warning" },
          ].map((m) => (
            <div key={m.label} className="ui-metric flex flex-col gap-0.5">
              <span className="text-2xl font-black" style={{
                color: "#D4AF37",
                textShadow: "0 0 18px rgba(212,175,55,0.45)",
                letterSpacing: "-0.03em"
              }}>{m.value}</span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em]"
                style={{ color: "rgba(253,251,247,0.22)" }}>{m.label}</span>
            </div>
          ))}
        </div>

        {/* ─── BOTTOM-RIGHT: compliance badge ─── */}
        <div className="absolute bottom-10 right-8 md:right-12 pointer-events-none">
          <div className="ui-card flex items-center gap-2 px-3.5 py-2.5 rounded-xl"
            style={{
              background: "rgba(10,10,16,0.65)", backdropFilter: "blur(16px)",
              border: "1px solid rgba(212,175,55,0.12)",
              boxShadow: "0 4px 24px rgba(0,0,0,0.35)",
            }}>
            <div className="w-1.5 h-1.5 rounded-full bg-[#10b981] animate-pulse" />
            <span className="text-[11px] font-medium" style={{ color: "rgba(253,251,247,0.38)" }}>
              GDPR Compliant · SOC 2 Ready
            </span>
          </div>
        </div>

        {/* ─── TOP-RIGHT: live status cards ─── */}
        <div className="absolute top-8 right-8 md:top-10 md:right-12 flex flex-col gap-3 pointer-events-none"
          style={{ width: 185 }}>
          {[
            { label: "Company Health", value: "78/100", color: "#10b981", dot: "#10b981" },
            { label: "High Risk", value: "89 employees", color: "#ef4444", dot: "#ef4444" },
            { label: "Prediction Active", value: "Live", color: "#3b82f6", dot: "#3b82f6" },
          ].map((c) => (
            <div key={c.label} className="ui-card rounded-xl px-4 py-3"
              style={{
                background: "rgba(8,8,14,0.6)", backdropFilter: "blur(18px)",
                border: "1px solid rgba(255,255,255,0.07)",
                boxShadow: "0 4px 24px rgba(0,0,0,0.4)",
              }}>
              <div className="flex items-center gap-1.5 mb-1">
                <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: c.dot, boxShadow: `0 0 6px ${c.dot}` }} />
                <span className="text-[10px] font-semibold uppercase tracking-widest"
                  style={{ color: "rgba(253,251,247,0.25)" }}>{c.label}</span>
              </div>
              <span className="text-base font-bold" style={{ color: c.color, letterSpacing: "-0.02em" }}>{c.value}</span>
            </div>
          ))}
        </div>

        {/* ─── CENTER BOTTOM: scroll-free indicator ─── */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 pointer-events-none flex flex-col items-center gap-1.5">
          <div className="w-px h-8 animate-pulse" style={{ background: "linear-gradient(to bottom, rgba(212,175,55,0.5), transparent)" }} />
          <span className="text-[9px] font-semibold uppercase tracking-[0.25em]"
            style={{ color: "rgba(253,251,247,0.15)" }}>Live Intelligence</span>
        </div>
      </div>
    </div>
  );
}
