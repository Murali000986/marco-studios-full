import { useRef } from "react";
import { motion, useMotionValue, useTransform, useInView } from "framer-motion";
import { Scissors, Palette, Sparkles, Volume2 } from "lucide-react";

interface TiltCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  index: number;
}

function TiltCard({ title, description, icon, index }: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(cardRef, { once: true, margin: "-80px" });

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useTransform(y, [-100, 100], [12, -12]);
  const rotateY = useTransform(x, [-100, 100], [-12, 12]);

  function handleMouseMove(event: React.MouseEvent<HTMLDivElement>) {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    x.set(event.clientX - (rect.left + rect.width / 2));
    y.set(event.clientY - (rect.top + rect.height / 2));
  }
  function handleMouseLeave() { x.set(0); y.set(0); }

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
      animate={isInView ? { opacity: 1, clipPath: "inset(0 0 0% 0)" } : {}}
      transition={{ duration: 0.85, delay: index * 0.12, ease: [0.22, 1, 0.36, 1] }}
      style={{ perspective: 1000 }}
    >
      <motion.div
        className="group relative h-full bg-card border border-border p-8 overflow-hidden"
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        whileHover={{ scale: 1.02 }}
        transition={{ type: "spring", stiffness: 400, damping: 30 }}
      >
        {/* Glow border */}
        <motion.div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          style={{
            background: "linear-gradient(135deg, rgba(245,166,35,0.15) 0%, transparent 60%)",
          }}
        />
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-primary/0 via-primary/80 to-primary/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <div className="absolute inset-[1px] bg-card z-0" />

        {/* Number */}
        <div className="absolute top-6 right-6 font-mono text-border text-4xl font-bold select-none z-10">
          {String(index + 1).padStart(2, "0")}
        </div>

        <div className="relative z-10" style={{ transform: "translateZ(30px)" }}>
          <div className="w-14 h-14 bg-background border border-border flex items-center justify-center mb-6 group-hover:border-primary/70 transition-all duration-300">
            <div className="text-primary group-hover:scale-110 transition-transform duration-300">
              {icon}
            </div>
          </div>
          <h3 className="text-2xl font-display mb-4 text-foreground">{title}</h3>
          <p className="text-muted-foreground leading-relaxed text-sm">{description}</p>

          <motion.div
            className="mt-6 flex items-center gap-2 text-primary text-xs font-medium tracking-widest uppercase opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          >
            <span>Learn more</span>
            <span>→</span>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function Services() {
  const headerRef = useRef(null);
  const isHeaderInView = useInView(headerRef, { once: true, margin: "-100px" });

  const services = [
    {
      title: "Cinematic Editing",
      description: "Pacing, rhythm, and structural storytelling that hooks viewers from the first frame to the last.",
      icon: <Scissors size={28} strokeWidth={1.5} />,
    },
    {
      title: "Color Grading",
      description: "Hollywood-grade color correction and grading to establish mood, direct focus, and elevate production value.",
      icon: <Palette size={28} strokeWidth={1.5} />,
    },
    {
      title: "VFX & Motion",
      description: "Seamless visual effects, wire removals, composite blending, and premium motion graphics.",
      icon: <Sparkles size={28} strokeWidth={1.5} />,
    },
    {
      title: "Sound Design",
      description: "Immersive audio scaping, foley, and dynamic mixing that makes your visuals physically felt.",
      icon: <Volume2 size={28} strokeWidth={1.5} />,
    },
  ];

  return (
    <section id="services" className="py-32 bg-background relative border-t border-border/50">
      {/* Ambient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/5 blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        <div ref={headerRef} className="mb-16 md:mb-24">
          <motion.span
            className="text-primary font-medium tracking-[0.3em] uppercase text-sm mb-4 block"
            initial={{ opacity: 0, x: -20 }}
            animate={isHeaderInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6 }}
          >
            Core Disciplines
          </motion.span>
          <motion.h3
            className="text-5xl md:text-7xl font-display text-foreground overflow-hidden"
            initial={{ clipPath: "inset(100% 0 0 0)" }}
            animate={isHeaderInView ? { clipPath: "inset(0% 0 0 0)" } : {}}
            transition={{ duration: 0.9, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          >
            THE ANATOMY OF <br />
            <span className="text-muted-foreground">A MASTERPIECE</span>
          </motion.h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-border/30">
          {services.map((service, index) => (
            <TiltCard key={service.title} {...service} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
