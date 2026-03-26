import { useRef } from "react";
import { motion, useInView, useScroll, useTransform } from "framer-motion";

export function About() {
  const ref = useRef<HTMLElement>(null);
  const textRef = useRef(null);
  const isInView = useInView(textRef, { once: true, margin: "-100px" });

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);

  const lines = [
    "THUG CINEMATIC was founded on a singular belief: every frame matters.",
    "We approach post-production not as an assembly line, but as the final rewrite of a story.",
    "From subtle pacing of a dialogue scene to the explosive energy of an action sequence — we craft motion that resonates emotionally.",
  ];

  return (
    <section ref={ref} id="about" className="py-32 bg-card relative overflow-hidden">
      {/* Ambient */}
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-primary/5 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10 flex flex-col lg:flex-row items-center gap-16 lg:gap-24">

        {/* Left Text */}
        <div ref={textRef} className="lg:w-1/2 relative">
          <motion.span
            className="text-primary font-medium tracking-[0.3em] uppercase text-sm mb-4 block"
            initial={{ opacity: 0, x: -20 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6 }}
          >
            Our Philosophy
          </motion.span>

          <motion.h3
            className="text-5xl md:text-6xl font-display text-foreground mb-10 leading-tight overflow-hidden"
            initial={{ clipPath: "inset(100% 0 0 0)" }}
            animate={isInView ? { clipPath: "inset(0% 0 0 0)" } : {}}
            transition={{ duration: 0.9, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          >
            WE DON'T JUST EDIT.
            <br />
            <span className="text-primary">WE CONSTRUCT REALITIES.</span>
          </motion.h3>

          <div className="space-y-5">
            {lines.map((line, i) => (
              <motion.p
                key={i}
                className="text-muted-foreground text-base md:text-lg font-light leading-relaxed overflow-hidden"
                initial={{ clipPath: "inset(100% 0 0 0)", opacity: 0 }}
                animate={isInView ? { clipPath: "inset(0% 0 0 0)", opacity: 1 } : {}}
                transition={{ duration: 0.7, delay: 0.3 + i * 0.15, ease: [0.22, 1, 0.36, 1] }}
              >
                {line}
              </motion.p>
            ))}
          </div>

          <motion.button
            className="mt-10 px-8 py-4 border border-border hover:border-primary hover:bg-primary/5 text-foreground font-medium tracking-widest uppercase transition-all duration-300 text-sm"
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.8, duration: 0.5 }}
          >
            Meet The Team →
          </motion.button>
        </div>

        {/* Right Visual */}
        <div className="lg:w-1/2 w-full">
          <motion.div
            initial={{ opacity: 0, clipPath: "inset(0 100% 0 0)" }}
            animate={isInView ? { opacity: 1, clipPath: "inset(0 0% 0 0)" } : {}}
            transition={{ duration: 1, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative aspect-[4/3] w-full overflow-hidden"
          >
            {/* Parallax image layer */}
            <motion.div className="absolute inset-[-10%]" style={{ y: imageY }}>
              <img
                src="https://images.unsplash.com/photo-1593508512255-86ab42a8e620?q=80&w=2000&auto=format&fit=crop"
                alt="Studio"
                className="w-full h-full object-cover opacity-40"
              />
            </motion.div>

            {/* Film strip decoration */}
            <div className="absolute inset-0 border border-border bg-black/50">
              <div className="absolute inset-y-0 left-3 w-3 border-x border-dashed border-white/10 flex flex-col justify-around py-3">
                {[...Array(18)].map((_, i) => (
                  <div key={i} className="w-full h-1.5 bg-black/40" />
                ))}
              </div>
              <div className="absolute inset-y-0 right-3 w-3 border-x border-dashed border-white/10 flex flex-col justify-around py-3">
                {[...Array(18)].map((_, i) => (
                  <div key={i} className="w-full h-1.5 bg-black/40" />
                ))}
              </div>
            </div>

            {/* Center content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
              <p className="font-display text-8xl md:text-9xl text-white/5 select-none absolute">EST. 2014</p>

              <motion.div
                className="relative w-40 h-40 rounded-full border border-primary/40 flex items-center justify-center"
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              >
                <div className="absolute inset-2 rounded-full border border-primary/20" />
                <div className="absolute inset-0 rounded-full border-t-2 border-primary opacity-60" />
              </motion.div>

              <motion.div
                className="absolute w-20 h-20 rounded-full bg-gradient-to-tr from-primary/80 to-amber-800/40 blur-xl"
                animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0.9, 0.5] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              />

              {/* Stats overlay */}
              <div className="absolute bottom-8 left-0 right-0 flex justify-around px-8">
                {[["4K+", "Ultra HD"], ["100%", "Creative"], ["10+", "Years"]].map(([val, label]) => (
                  <div key={label} className="text-center">
                    <div className="font-display text-2xl text-primary">{val}</div>
                    <div className="text-xs text-white/40 uppercase tracking-widest">{label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="absolute -bottom-6 -right-6 w-48 h-48 bg-primary/20 blur-[80px] pointer-events-none" />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
