import { Cursor } from "@/components/Cursor";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { Marquee } from "@/components/Marquee";
import { Services } from "@/components/Services";
import { Showcase } from "@/components/Showcase";
import { StackCards } from "@/components/StackCards";
import { Stats } from "@/components/Stats";
import { About } from "@/components/About";
import { Footer } from "@/components/Footer";
import { GrainOverlay } from "@/components/GrainOverlay";

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/30">
      <GrainOverlay />
      <Cursor />
      <Navbar />
      <main>
        <Hero />
        <Marquee />
        <Services />
        <Showcase />
        <StackCards />
        <Stats />
        <About />
      </main>
      <Footer />
    </div>
  );
}
