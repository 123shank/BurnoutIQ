import React from "react";
import { Link } from "wouter";

export function NavBar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 md:px-12 md:py-6 bg-background/50 backdrop-blur-md border-b border-white/5">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded bg-primary/20 flex items-center justify-center border border-primary/50">
          <div className="w-3 h-3 bg-primary rounded-full animate-pulse" />
        </div>
        <span className="text-xl font-bold tracking-tight text-white">BurnoutIQ</span>
      </div>
      
      <div className="hidden md:flex items-center gap-8">
        <a href="#platform" className="text-sm font-medium text-white/70 hover:text-white transition-colors">Platform</a>
        <a href="#solution" className="text-sm font-medium text-white/70 hover:text-white transition-colors">Solution</a>
        <a href="#demo" className="text-sm font-medium text-white/70 hover:text-white transition-colors">Interactive Demo</a>
      </div>

      <div className="flex items-center gap-4">
        <a href="#contact" className="text-sm font-semibold text-primary hover:text-primary/80 transition-colors">
          Contact Sales
        </a>
      </div>
    </nav>
  );
}
