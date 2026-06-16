import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";

export function AIEngineSection() {
  const mountRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current || !containerRef.current) return;

    const w = mountRef.current.clientWidth || window.innerWidth;
    const h = mountRef.current.clientHeight || 600;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, w / h, 0.1, 1000);
    camera.position.set(0, 0, 22);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return;
    }
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mountRef.current.appendChild(renderer.domElement);

    const layers = [
      { x: -10, nodes: 5, color: 0xd4af37 },
      { x: 0, nodes: 8, color: 0x3b82f6 },
      { x: 10, nodes: 5, color: 0x10b981 },
    ];

    const nodeMeshes: THREE.Mesh[][] = [];
    const nodePositions: THREE.Vector3[][] = [];

    layers.forEach((layer) => {
      const meshes: THREE.Mesh[] = [];
      const positions: THREE.Vector3[] = [];
      const spacing = 14 / (layer.nodes - 1);
      for (let i = 0; i < layer.nodes; i++) {
        const geo = new THREE.SphereGeometry(0.35, 16, 16);
        const mat = new THREE.MeshPhongMaterial({
          color: layer.color,
          emissive: layer.color,
          emissiveIntensity: 0.6,
          transparent: true,
          opacity: 0.9,
        });
        const mesh = new THREE.Mesh(geo, mat);
        const y = -7 + i * spacing;
        mesh.position.set(layer.x, y, 0);
        scene.add(mesh);
        meshes.push(mesh);
        positions.push(new THREE.Vector3(layer.x, y, 0));
      }
      nodeMeshes.push(meshes);
      nodePositions.push(positions);
    });

    const lineMaterial = new THREE.LineBasicMaterial({
      color: 0x3b82f6,
      transparent: true,
      opacity: 0.12,
    });

    for (let l = 0; l < nodePositions.length - 1; l++) {
      for (const p1 of nodePositions[l]) {
        for (const p2 of nodePositions[l + 1]) {
          const geo = new THREE.BufferGeometry().setFromPoints([p1, p2]);
          const line = new THREE.Line(geo, lineMaterial);
          scene.add(line);
        }
      }
    }

    const particleCount = 120;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 30;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({ color: 0xd4af37, size: 0.06, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending });
    const particleSystem = new THREE.Points(particleGeo, particleMat);
    scene.add(particleSystem);

    scene.add(new THREE.AmbientLight(0xffffff, 0.3));
    const pl = new THREE.PointLight(0x3b82f6, 2, 50);
    pl.position.set(0, 5, 10);
    scene.add(pl);
    const pl2 = new THREE.PointLight(0xd4af37, 1.5, 50);
    pl2.position.set(-10, -5, 5);
    scene.add(pl2);

    let animId: number;
    const clock = new THREE.Clock();
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      scene.rotation.y = Math.sin(t * 0.15) * 0.3;
      nodeMeshes.forEach((layer, li) => {
        layer.forEach((mesh, ni) => {
          const mat = mesh.material as THREE.MeshPhongMaterial;
          mat.emissiveIntensity = 0.4 + 0.4 * Math.sin(t * 1.5 + li * 1.5 + ni * 0.5);
        });
      });
      particleSystem.rotation.y = t * 0.05;
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!mountRef.current) return;
      const nw = mountRef.current.clientWidth;
      const nh = mountRef.current.clientHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", handleResize);

    const ctx = gsap.context(() => {
      gsap.from(".ai-stat", {
        scrollTrigger: { trigger: containerRef.current, start: "top 65%" },
        opacity: 0,
        y: 40,
        duration: 1.2,
        stagger: 0.2,
        ease: "power3.out",
      });
    }, containerRef);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
      if (mountRef.current && renderer.domElement.parentNode === mountRef.current) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={containerRef}
      id="platform"
      className="relative overflow-hidden"
      style={{ background: "#060608", minHeight: "100vh" }}
    >
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] opacity-10"
          style={{ background: "radial-gradient(ellipse, #3B82F6 0%, transparent 70%)" }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-32 flex flex-col lg:flex-row items-center gap-16">
        <div className="flex-1 min-w-0">
          <p className="uppercase tracking-[0.35em] text-xs text-[#3B82F6] mb-5 font-semibold">
            AI Engine
          </p>
          <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-10 leading-tight">
            Intelligence That<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#3B82F6] to-[#60a5fa]">
              Sees What Humans Miss
            </span>
          </h2>

          <div className="grid grid-cols-1 gap-6 mb-10">
            {[
              { value: "94%", label: "Prediction Accuracy", color: "#D4AF37" },
              { value: "50+", label: "Behavioral Indicators Monitored", color: "#3B82F6" },
              { value: "2", label: "ML Models in Ensemble (XGBoost + Random Forest)", color: "#10B981" },
            ].map((s) => (
              <div
                key={s.label}
                className="ai-stat flex items-center gap-5 p-5 rounded-2xl border"
                style={{
                  background: "rgba(255,255,255,0.03)",
                  borderColor: "rgba(255,255,255,0.07)",
                }}
              >
                <div className="text-4xl font-black flex-shrink-0" style={{ color: s.color, textShadow: `0 0 20px ${s.color}40` }}>
                  {s.value}
                </div>
                <div className="text-sm text-white/60 font-medium">{s.label}</div>
              </div>
            ))}
          </div>

          <div
            className="text-xs text-white/25 border rounded-xl p-4 leading-relaxed"
            style={{ borderColor: "rgba(255,255,255,0.06)", background: "rgba(255,255,255,0.02)" }}
          >
            Predictions are risk indicators based on proxy metrics, not clinical diagnoses. Validate all outputs with qualified HR professionals before deployment.
          </div>
        </div>

        <div
          ref={mountRef}
          className="flex-1 w-full rounded-3xl overflow-hidden border"
          style={{
            minHeight: "500px",
            borderColor: "rgba(59,130,246,0.15)",
            background: "rgba(59,130,246,0.02)",
          }}
        />
      </div>
    </section>
  );
}
