import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";

export function ProblemSection() {
  const mountRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current || !containerRef.current) return;

    // ThreeJS Wireframe Background
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 30;
    camera.position.y = 10;
    camera.lookAt(0, 0, 0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return;
    }
    renderer.setSize(window.innerWidth, window.innerHeight);
    mountRef.current.appendChild(renderer.domElement);

    const geometry = new THREE.PlaneGeometry(100, 100, 40, 40);
    const material = new THREE.MeshBasicMaterial({ 
      color: 0x333333, 
      wireframe: true,
      transparent: true,
      opacity: 0.15
    });
    
    // Add distortion to plane
    const pos = geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const z = Math.sin(pos.getX(i) * 0.2) * Math.cos(pos.getY(i) * 0.2) * 3;
      pos.setZ(i, z);
    }
    
    const plane = new THREE.Mesh(geometry, material);
    plane.rotation.x = -Math.PI / 2;
    scene.add(plane);

    const animate = () => {
      requestAnimationFrame(animate);
      plane.position.z += 0.02;
      if (plane.position.z > 5) plane.position.z = 0;
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", handleResize);

    // GSAP ScrollTrigger
    const ctx = gsap.context(() => {
      gsap.from(".stat-item", {
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 60%",
        },
        y: 100,
        opacity: 0,
        duration: 1.5,
        stagger: 0.3,
        ease: "power3.out"
      });
    }, containerRef);

    return () => {
      window.removeEventListener("resize", handleResize);
      mountRef.current?.removeChild(renderer.domElement);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      ctx.revert();
    };
  }, []);

  return (
    <section ref={containerRef} className="relative py-32 bg-[#0a0a0a] overflow-hidden border-t border-white/5">
      <div ref={mountRef} className="absolute inset-0 z-0 opacity-40 pointer-events-none" />
      
      <div className="relative z-10 max-w-7xl mx-auto px-6">
        <h2 className="text-3xl md:text-5xl font-bold text-center mb-24 text-white/90">
          The Invisible Crisis
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-16 md:gap-8">
          <div className="stat-item flex flex-col items-center text-center">
            <div className="text-6xl md:text-7xl font-extrabold text-[#D4AF37] mb-6 drop-shadow-[0_0_20px_rgba(212,175,55,0.2)]">
              1 in 3
            </div>
            <p className="text-xl md:text-2xl font-medium text-white/80">Employees at high risk</p>
            <p className="text-sm text-white/40 mt-3 max-w-[250px]">Experiencing severe exhaustion and cognitive load.</p>
          </div>

          <div className="stat-item flex flex-col items-center text-center">
            <div className="text-6xl md:text-7xl font-extrabold text-[#3B82F6] mb-6 drop-shadow-[0_0_20px_rgba(59,130,246,0.2)]">
              +40%
            </div>
            <p className="text-xl md:text-2xl font-medium text-white/80">Increase in overtime</p>
            <p className="text-sm text-white/40 mt-3 max-w-[250px]">Since 2020, disrupting work-life boundaries globally.</p>
          </div>

          <div className="stat-item flex flex-col items-center text-center">
            <div className="text-6xl md:text-7xl font-extrabold text-[#10B981] mb-6 drop-shadow-[0_0_20px_rgba(16,185,129,0.2)]">
              1.5x
            </div>
            <p className="text-xl md:text-2xl font-medium text-white/80">Salary lost per attrition</p>
            <p className="text-sm text-white/40 mt-3 max-w-[250px]">The true cost of replacing burned out top talent.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
