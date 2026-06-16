import { NavBar } from "@/components/landing/NavBar";
import { HeroScene } from "@/components/landing/HeroScene";
import { ProblemSection } from "@/components/landing/ProblemSection";
import { SolutionSection } from "@/components/landing/SolutionSection";
import { AIEngineSection } from "@/components/landing/AIEngineSection";
import { DemoSection } from "@/components/landing/DemoSection";
import { BenefitsSection } from "@/components/landing/BenefitsSection";
import { Footer } from "@/components/landing/Footer";

export default function Landing() {
  return (
    <main className="bg-background min-h-screen text-foreground overflow-x-hidden">
      <NavBar />
      <HeroScene />
      <ProblemSection />
      <SolutionSection />
      <AIEngineSection />
      <DemoSection />
      <BenefitsSection />
      <Footer />
    </main>
  );
}
