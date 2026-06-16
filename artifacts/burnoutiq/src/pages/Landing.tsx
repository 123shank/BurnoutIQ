import { useEffect, useRef } from "react";
import { useLocation } from "wouter";
import * as THREE from "three";
import gsap from "gsap";

export default function Landing() {
  const mountRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!mountRef.current) return;

    // ── Scene ────────────────────────────────────────────────────────────
    const W = window.innerWidth;
    const H = window.innerHeight;
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x020204, 0.018);

    const camera = new THREE.PerspectiveCamera(65, W / H, 0.1, 300);
    camera.position.set(0, 0, 28);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    } catch {
      return;
    }
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x020204, 1);
    mountRef.current.appendChild(renderer.domElement);

    // ── Crystalline Pulse Core ────────────────────────────────────────────
    const coreGeo = new THREE.IcosahedronGeometry(4, 1);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0xd4af37,
      emissive: 0x8b6914,
      emissiveIntensity: 0.4,
      metalness: 0.95,
      roughness: 0.05,
      transparent: true,
      opacity: 0.88,
      wireframe: false,
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    scene.add(core);

    // ── Core wireframe shell ─────────────────────────────────────────────
    const wireGeo = new THREE.IcosahedronGeometry(4.3, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xd4af37,
      wireframe: true,
      transparent: true,
      opacity: 0.12,
    });
    const wireCore = new THREE.Mesh(wireGeo, wireMat);
    scene.add(wireCore);

    // ── Outer glow ring ──────────────────────────────────────────────────
    const ringGeo = new THREE.TorusGeometry(6.5, 0.04, 8, 100);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xd4af37, transparent: true, opacity: 0.25 });
    const ring1 = new THREE.Mesh(ringGeo, ringMat);
    ring1.rotation.x = Math.PI / 3;
    scene.add(ring1);

    const ring2Geo = new THREE.TorusGeometry(8, 0.025, 8, 100);
    const ring2Mat = new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.15 });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.x = Math.PI / 5;
    ring2.rotation.z = Math.PI / 6;
    scene.add(ring2);

    const ring3Geo = new THREE.TorusGeometry(10, 0.015, 8, 100);
    const ring3Mat = new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.1 });
    const ring3 = new THREE.Mesh(ring3Geo, ring3Mat);
    ring3.rotation.x = -Math.PI / 4;
    ring3.rotation.y = Math.PI / 7;
    scene.add(ring3);

    // ── Network nodes ────────────────────────────────────────────────────
    const nodeGroup = new THREE.Group();
    const nodeCount = 32;
    const nodePositions: THREE.Vector3[] = [];
    const nodeMeshes: THREE.Mesh[] = [];
    const nodeColors = [0xd4af37, 0x3b82f6, 0x10b981, 0xef4444, 0xf59e0b];

    for (let i = 0; i < nodeCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 9 + Math.random() * 8;
      const pos = new THREE.Vector3(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi)
      );
      nodePositions.push(pos);
      const geo = new THREE.SphereGeometry(0.12 + Math.random() * 0.1, 8, 8);
      const color = nodeColors[Math.floor(Math.random() * nodeColors.length)];
      const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.7 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(pos);
      nodeGroup.add(mesh);
      nodeMeshes.push(mesh);
    }
    scene.add(nodeGroup);

    // ── Connection lines ─────────────────────────────────────────────────
    const lineGroup = new THREE.Group();
    for (let i = 0; i < nodeCount; i++) {
      for (let j = i + 1; j < nodeCount; j++) {
        if (nodePositions[i].distanceTo(nodePositions[j]) < 9) {
          const points = [nodePositions[i], nodePositions[j]];
          const geo = new THREE.BufferGeometry().setFromPoints(points);
          const mat = new THREE.LineBasicMaterial({
            color: 0x3b82f6,
            transparent: true,
            opacity: 0.08,
          });
          lineGroup.add(new THREE.Line(geo, mat));
        }
      }
    }
    scene.add(lineGroup);

    // ── Particle field ───────────────────────────────────────────────────
    const pCount = 3500;
    const pPositions = new Float32Array(pCount * 3);
    const pSpeeds = new Float32Array(pCount);
    for (let i = 0; i < pCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 80;
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 80;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 80;
      pSpeeds[i] = 0.2 + Math.random() * 0.8;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xd4af37,
      size: 0.06,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Blue particles
    const bp = new Float32Array(1500 * 3);
    for (let i = 0; i < 1500 * 3; i++) bp[i] = (Math.random() - 0.5) * 90;
    const bpGeo = new THREE.BufferGeometry();
    bpGeo.setAttribute("position", new THREE.BufferAttribute(bp, 3));
    const bpMat = new THREE.PointsMaterial({ color: 0x3b82f6, size: 0.04, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending });
    const blueParticles = new THREE.Points(bpGeo, bpMat);
    scene.add(blueParticles);

    // ── Lights ───────────────────────────────────────────────────────────
    scene.add(new THREE.AmbientLight(0x0a0a1a, 1));

    const goldLight = new THREE.PointLight(0xd4af37, 4, 30);
    goldLight.position.set(0, 0, 8);
    scene.add(goldLight);

    const blueLight = new THREE.PointLight(0x3b82f6, 3, 40);
    blueLight.position.set(-12, 8, 5);
    scene.add(blueLight);

    const greenLight = new THREE.PointLight(0x10b981, 2, 35);
    greenLight.position.set(12, -8, 0);
    scene.add(greenLight);

    // ── GSAP pulse animation on core ─────────────────────────────────────
    const pulseTl = gsap.timeline({ repeat: -1, yoyo: true });
    pulseTl.to(core.scale, { x: 1.12, y: 1.12, z: 1.12, duration: 2.2, ease: "sine.inOut" });
    pulseTl.to(coreMat, { emissiveIntensity: 0.9, duration: 2.2, ease: "sine.inOut" }, 0);

    const wirePulse = gsap.timeline({ repeat: -1, yoyo: true });
    wirePulse.to(wireCore.scale, { x: 1.08, y: 1.08, z: 1.08, duration: 3, ease: "sine.inOut" });
    wirePulse.to(wireMat, { opacity: 0.25, duration: 3, ease: "sine.inOut" }, 0);

    // ── Mouse parallax ───────────────────────────────────────────────────
    let mx = 0, my = 0, tx = 0, ty = 0;
    const onMouse = (e: MouseEvent) => {
      mx = (e.clientX / W - 0.5) * 2;
      my = -(e.clientY / H - 0.5) * 2;
    };
    window.addEventListener("mousemove", onMouse);

    // ── Text entrance ────────────────────────────────────────────────────
    const ctx = gsap.context(() => {
      gsap.from(".land-tag", { opacity: 0, y: 30, duration: 1.2, delay: 0.4, ease: "power3.out" });
      gsap.from(".land-word", { opacity: 0, y: 80, duration: 1.4, stagger: 0.08, delay: 0.8, ease: "power4.out" });
      gsap.from(".land-sub", { opacity: 0, y: 20, duration: 1, delay: 1.8, ease: "power3.out" });
      gsap.from(".land-cta", { opacity: 0, y: 20, scale: 0.95, duration: 0.9, stagger: 0.12, delay: 2.1, ease: "back.out(1.4)" });
      gsap.from(".land-metric", { opacity: 0, x: -30, duration: 0.8, stagger: 0.1, delay: 2.5, ease: "power3.out" });
    }, overlayRef);

    // ── Render loop ──────────────────────────────────────────────────────
    const clock = new THREE.Clock();
    let animId: number;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      tx += (mx * 2 - tx) * 0.04;
      ty += (my * 1.2 - ty) * 0.04;
      camera.position.x = tx;
      camera.position.y = ty;
      camera.lookAt(0, 0, 0);

      core.rotation.y += 0.004;
      core.rotation.x = Math.sin(t * 0.3) * 0.15;
      wireCore.rotation.y -= 0.003;
      wireCore.rotation.z = Math.sin(t * 0.2) * 0.1;

      ring1.rotation.z += 0.006;
      ring2.rotation.z -= 0.004;
      ring3.rotation.y += 0.003;

      nodeGroup.rotation.y = t * 0.07;
      lineGroup.rotation.y = t * 0.07;

      particles.rotation.y = t * 0.015;
      blueParticles.rotation.y = -t * 0.012;
      blueParticles.rotation.x = t * 0.008;

      // Pulsing gold light
      goldLight.intensity = 3.5 + Math.sin(t * 1.8) * 1.5;
      goldLight.position.x = Math.sin(t * 0.5) * 3;
      goldLight.position.y = Math.cos(t * 0.4) * 3;

      blueLight.intensity = 2.5 + Math.sin(t * 1.3 + 1) * 1;
      blueLight.position.x = -12 + Math.sin(t * 0.3) * 4;

      // Twinkling nodes
      nodeMeshes.forEach((mesh, i) => {
        const mat = mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = 0.4 + 0.5 * Math.abs(Math.sin(t * 0.8 + i * 0.4));
      });

      renderer.render(scene, camera);
    };
    animate();

    // ── Resize ───────────────────────────────────────────────────────────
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
      pulseTl.kill();
      wirePulse.kill();
      ctx.revert();
      if (mountRef.current?.contains(renderer.domElement)) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden select-none" style={{ background: "#020204" }}>
      {/* ── 3D Canvas ── */}
      <div ref={mountRef} className="absolute inset-0 z-0" />

      {/* ── Radial vignette ── */}
      <div
        className="absolute inset-0 z-10 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse 70% 60% at 50% 50%, transparent 40%, rgba(2,2,4,0.55) 100%)",
        }}
      />

      {/* ── Ambient bottom gradient ── */}
      <div
        className="absolute bottom-0 left-0 right-0 h-40 z-10 pointer-events-none"
        style={{ background: "linear-gradient(to top, rgba(2,2,4,0.95), transparent)" }}
      />

      {/* ── Ambient top gradient ── */}
      <div
        className="absolute top-0 left-0 right-0 h-24 z-10 pointer-events-none"
        style={{ background: "linear-gradient(to bottom, rgba(2,2,4,0.8), transparent)" }}
      />

      {/* ── Nav ── */}
      <nav className="absolute top-0 left-0 right-0 z-30 flex items-center justify-between px-8 py-6 md:px-14">
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: "rgba(212,175,55,0.15)", border: "1px solid rgba(212,175,55,0.4)" }}
          >
            <div
              className="w-3 h-3 rounded-full animate-pulse"
              style={{ background: "#D4AF37", boxShadow: "0 0 8px #D4AF37" }}
            />
          </div>
          <span
            className="text-lg font-black tracking-tight"
            style={{ color: "#FDFBF7", letterSpacing: "-0.02em" }}
          >
            BurnoutIQ
          </span>
        </div>

        <button
          data-testid="button-nav-login"
          onClick={() => setLocation("/login")}
          className="text-sm font-semibold transition-all duration-300 hover:scale-105"
          style={{
            color: "#D4AF37",
            border: "1px solid rgba(212,175,55,0.35)",
            padding: "8px 22px",
            borderRadius: "100px",
            background: "rgba(212,175,55,0.06)",
            backdropFilter: "blur(8px)",
          }}
        >
          Sign In
        </button>
      </nav>

      {/* ── Main Overlay Content ── */}
      <div
        ref={overlayRef}
        className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center px-6"
      >
        {/* Tag */}
        <div
          className="land-tag inline-flex items-center gap-2 mb-8"
          style={{
            background: "rgba(212,175,55,0.08)",
            border: "1px solid rgba(212,175,55,0.2)",
            borderRadius: "100px",
            padding: "6px 18px",
            backdropFilter: "blur(12px)",
          }}
        >
          <div className="w-1.5 h-1.5 rounded-full bg-[#D4AF37] animate-pulse" />
          <span
            className="text-xs font-semibold uppercase tracking-[0.28em]"
            style={{ color: "rgba(212,175,55,0.9)" }}
          >
            Enterprise AI Platform
          </span>
        </div>

        {/* Headline */}
        <h1
          className="font-black leading-none mb-6"
          style={{
            fontSize: "clamp(2.8rem, 7vw, 7.5rem)",
            letterSpacing: "-0.03em",
            maxWidth: "820px",
          }}
        >
          {"Predict Workforce".split(" ").map((w) => (
            <span key={w} className="inline-block overflow-hidden mr-[0.2em]">
              <span className="land-word inline-block" style={{ color: "#FDFBF7" }}>{w}</span>
            </span>
          ))}
          <br />
          <span className="inline-block overflow-hidden">
            <span
              className="land-word inline-block"
              style={{
                color: "transparent",
                backgroundImage: "linear-gradient(135deg, #D4AF37 0%, #f5d98b 50%, #D4AF37 100%)",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
              }}
            >
              Burnout.
            </span>
          </span>
        </h1>

        {/* Subheading */}
        <p
          className="land-sub mb-12 font-light"
          style={{
            color: "rgba(253,251,247,0.45)",
            fontSize: "clamp(0.95rem, 1.6vw, 1.25rem)",
            maxWidth: "480px",
            lineHeight: 1.7,
          }}
        >
          AI-powered workforce intelligence that detects burnout risk
          30–60 days before it becomes a crisis.
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <button
            data-testid="button-get-started"
            onClick={() => setLocation("/login")}
            className="land-cta relative group font-bold transition-all duration-300 hover:scale-105"
            style={{
              background: "linear-gradient(135deg, #D4AF37 0%, #ebd074 100%)",
              color: "#0a0a0a",
              padding: "16px 40px",
              borderRadius: "100px",
              fontSize: "0.95rem",
              letterSpacing: "0.02em",
              boxShadow: "0 0 40px rgba(212,175,55,0.35), 0 8px 32px rgba(212,175,55,0.2)",
            }}
          >
            Get Started
          </button>

          <button
            data-testid="button-view-platform"
            onClick={() => setLocation("/login")}
            className="land-cta font-semibold transition-all duration-300 hover:scale-105"
            style={{
              background: "rgba(253,251,247,0.04)",
              color: "rgba(253,251,247,0.8)",
              padding: "16px 40px",
              borderRadius: "100px",
              fontSize: "0.95rem",
              border: "1px solid rgba(253,251,247,0.14)",
              backdropFilter: "blur(12px)",
            }}
          >
            View Platform
          </button>
        </div>

        {/* Live metrics strip */}
        <div
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-8 sm:gap-12"
          style={{ whiteSpace: "nowrap" }}
        >
          {[
            { value: "94%", label: "Prediction Accuracy" },
            { value: "50+", label: "Behavioral Signals" },
            { value: "1,247", label: "Employees Analyzed" },
          ].map((m) => (
            <div key={m.label} className="land-metric flex flex-col items-center gap-1">
              <span
                className="text-xl font-black"
                style={{ color: "#D4AF37", textShadow: "0 0 16px rgba(212,175,55,0.5)" }}
              >
                {m.value}
              </span>
              <span
                className="text-xs font-medium uppercase tracking-widest"
                style={{ color: "rgba(253,251,247,0.25)", letterSpacing: "0.18em" }}
              >
                {m.label}
              </span>
            </div>
          ))}
        </div>

        {/* Scroll cue removed — single screen */}
      </div>
    </div>
  );
}
