import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";

export function HeroScene() {
  const mountRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0d0d0d, 0.0015);
    
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 15;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return;
    }
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mountRef.current.appendChild(renderer.domElement);

    // Crystalline Core
    const geometry = new THREE.IcosahedronGeometry(3, 0);
    const material = new THREE.MeshPhysicalMaterial({
      color: 0xd4af37,
      transmission: 0.9,
      opacity: 1,
      metalness: 0.8,
      roughness: 0.0,
      ior: 1.5,
      thickness: 2.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    });
    const core = new THREE.Mesh(geometry, material);
    scene.add(core);

    // Particles
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 2000;
    const posArray = new Float32Array(particlesCount * 3);
    for (let i = 0; i < particlesCount * 3; i++) {
      posArray[i] = (Math.random() - 0.5) * 40;
    }
    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const particlesMaterial = new THREE.PointsMaterial({
      size: 0.05,
      color: 0x3b82f6,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    });
    const particles = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particles);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);
    scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0xd4af37, 2, 50);
    pointLight1.position.set(5, 5, 5);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0x3b82f6, 2, 50);
    pointLight2.position.set(-5, -5, 5);
    scene.add(pointLight2);

    // Animation loop
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const handleMouseMove = (event: MouseEvent) => {
      mouseX = (event.clientX - window.innerWidth / 2) * 0.01;
      mouseY = (event.clientY - window.innerHeight / 2) * 0.01;
    };
    window.addEventListener("mousemove", handleMouseMove);

    gsap.to(core.scale, {
      x: 1.08,
      y: 1.08,
      z: 1.08,
      duration: 2.5,
      yoyo: true,
      repeat: -1,
      ease: "power2.inOut"
    });

    const clock = new THREE.Clock();

    const animate = () => {
      requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      targetX = mouseX * 0.5;
      targetY = mouseY * 0.5;
      
      core.rotation.y += 0.005;
      core.rotation.x += 0.002;

      particles.rotation.y = -elapsedTime * 0.05;
      particles.rotation.x = elapsedTime * 0.02;

      camera.position.x += (targetX - camera.position.x) * 0.05;
      camera.position.y += (-targetY - camera.position.y) * 0.05;
      camera.lookAt(scene.position);

      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", handleResize);

    // Text Animation
    const ctx = gsap.context(() => {
      gsap.from(".hero-word", {
        y: 100,
        opacity: 0,
        duration: 1.2,
        stagger: 0.1,
        ease: "power4.out",
        delay: 0.5
      });
      gsap.from(".hero-sub", {
        opacity: 0,
        y: 20,
        duration: 1,
        delay: 1.5
      });
      gsap.from(".hero-cta", {
        opacity: 0,
        y: 20,
        duration: 1,
        delay: 1.8
      });
    }, textRef);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", handleResize);
      mountRef.current?.removeChild(renderer.domElement);
      geometry.dispose();
      material.dispose();
      particlesGeometry.dispose();
      particlesMaterial.dispose();
      renderer.dispose();
      ctx.revert();
    };
  }, []);

  return (
    <section className="relative w-full h-screen overflow-hidden bg-[#0a0a0a]">
      <div ref={mountRef} className="absolute inset-0 z-0" />
      
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#0a0a0a] z-10 pointer-events-none" />

      <div ref={textRef} className="relative z-20 h-full flex flex-col items-center justify-center text-center px-4 max-w-6xl mx-auto">
        <div className="hero-sub mb-6 inline-block uppercase tracking-[0.3em] text-xs md:text-sm font-semibold text-[#E5E8EC] bg-white/5 border border-white/10 px-4 py-2 rounded-full backdrop-blur-sm">
          Enterprise AI Platform
        </div>
        
        <h1 className="text-5xl md:text-7xl lg:text-[7rem] font-extrabold leading-[1.1] tracking-tight mb-8">
          <span className="inline-block overflow-hidden"><span className="hero-word inline-block">Predict</span></span>{" "}
          <span className="inline-block overflow-hidden"><span className="hero-word inline-block">Workforce</span></span>{" "}
          <span className="inline-block overflow-hidden"><span className="hero-word inline-block text-transparent bg-clip-text bg-gradient-to-r from-[#D4AF37] to-[#f3db8f]">Burnout</span></span><br/>
          <span className="inline-block overflow-hidden"><span className="hero-word inline-block">Before</span></span>{" "}
          <span className="inline-block overflow-hidden"><span className="hero-word inline-block">It</span></span>{" "}
          <span className="inline-block overflow-hidden"><span className="hero-word inline-block">Happens</span></span>
        </h1>
        
        <p className="hero-sub text-lg md:text-2xl text-white/60 max-w-2xl mb-12 font-light">
          Enterprise AI Platform for Workforce Intelligence and Burnout Prevention
        </p>

        <div className="hero-cta flex flex-col sm:flex-row gap-6">
          <button className="px-8 py-4 bg-[#D4AF37] text-black font-bold rounded-full hover:bg-[#ebd074] transition-colors shadow-[0_0_30px_rgba(212,175,55,0.3)]">
            Get Started
          </button>
          <button className="px-8 py-4 bg-transparent border border-[#D4AF37] text-[#D4AF37] font-bold rounded-full hover:bg-[#D4AF37]/10 transition-colors">
            View Platform
          </button>
        </div>
      </div>

      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center opacity-50 animate-bounce">
        <div className="w-0.5 h-12 bg-gradient-to-b from-[#D4AF37] to-transparent mb-2" />
      </div>
    </section>
  );
}
