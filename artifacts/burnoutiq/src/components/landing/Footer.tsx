import React, { useEffect, useRef } from "react";
import * as THREE from "three";

export function Footer() {
  const globeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!globeRef.current) return;
    const w = globeRef.current.clientWidth || 300;
    const h = globeRef.current.clientHeight || 300;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, w / h, 0.1, 1000);
    camera.position.z = 5;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return;
    }
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    globeRef.current.appendChild(renderer.domElement);

    const globeGeo = new THREE.SphereGeometry(2, 24, 24);
    const globeMat = new THREE.MeshBasicMaterial({ color: 0xd4af37, wireframe: true, transparent: true, opacity: 0.12 });
    const globe = new THREE.Mesh(globeGeo, globeMat);
    scene.add(globe);

    const ringGeo = new THREE.TorusGeometry(2.6, 0.02, 8, 60);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.15 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 3;
    scene.add(ring);

    let animId: number;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      globe.rotation.y += 0.003;
      globe.rotation.x += 0.001;
      ring.rotation.z += 0.002;
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!globeRef.current) return;
      const nw = globeRef.current.clientWidth;
      const nh = globeRef.current.clientHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
      if (globeRef.current && renderer.domElement.parentNode === globeRef.current) {
        globeRef.current.removeChild(renderer.domElement);
      }
      globeGeo.dispose();
      globeMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      renderer.dispose();
    };
  }, []);

  const cols = [
    {
      title: "Platform",
      links: ["Dashboard", "Predictions", "Analytics", "Reports", "Integrations"],
    },
    {
      title: "Company",
      links: ["About", "Methodology", "Security", "Compliance", "Contact Sales"],
    },
    {
      title: "Legal",
      links: ["Privacy Policy", "Terms of Service", "Ethics Statement", "GDPR", "Support Center"],
    },
  ];

  return (
    <footer
      className="relative overflow-hidden"
      style={{ background: "#060608", borderTop: "1px solid rgba(255,255,255,0.05)" }}
    >
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute bottom-0 left-0 right-0 h-px"
          style={{ background: "linear-gradient(90deg, transparent, rgba(212,175,55,0.2), transparent)" }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-16 mb-20">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-6">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center border"
                style={{ background: "rgba(212,175,55,0.1)", borderColor: "rgba(212,175,55,0.25)" }}
              >
                <div className="w-3.5 h-3.5 rounded-full bg-[#D4AF37] opacity-80" style={{ boxShadow: "0 0 8px #D4AF37" }} />
              </div>
              <span className="text-xl font-black tracking-tight text-white">BurnoutIQ</span>
            </div>
            <p className="text-sm text-white/35 leading-relaxed max-w-xs mb-8">
              Enterprise AI platform that predicts workforce burnout risk before it becomes a business crisis.
            </p>
            <div className="flex gap-4">
              {["LinkedIn", "Twitter"].map((s) => (
                <a
                  key={s}
                  href="#"
                  data-testid={`link-social-${s.toLowerCase()}`}
                  className="text-xs text-white/30 hover:text-[#D4AF37] transition-colors border border-white/08 rounded-full px-4 py-2"
                  style={{ borderColor: "rgba(255,255,255,0.08)" }}
                >
                  {s}
                </a>
              ))}
            </div>

            <div
              ref={globeRef}
              className="mt-10 rounded-2xl overflow-hidden opacity-60"
              style={{ width: "200px", height: "200px" }}
            />
          </div>

          {cols.map((col) => (
            <div key={col.title}>
              <h4 className="text-xs font-bold text-white uppercase tracking-widest mb-6">{col.title}</h4>
              <ul className="space-y-4">
                {col.links.map((link) => (
                  <li key={link}>
                    <a
                      href="#"
                      data-testid={`link-footer-${link.toLowerCase().replace(/\s/g, "-")}`}
                      className="text-sm text-white/30 hover:text-white/70 transition-colors"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div
          className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4"
          style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}
        >
          <p className="text-xs text-white/20">
            2024 BurnoutIQ. All rights reserved.
          </p>
          <p className="text-xs text-white/15 max-w-lg text-center">
            Predictions are AI-generated risk indicators based on behavioral proxy metrics. Not for clinical use. Validate with qualified HR professionals.
          </p>
          <div className="flex gap-2">
            {["Privacy", "Terms", "Ethics"].map((l) => (
              <a key={l} href="#" className="text-xs text-white/20 hover:text-white/40 transition-colors">
                {l}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
