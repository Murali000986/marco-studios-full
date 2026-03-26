import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import CountUp from "react-countup";

export function Stats() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  const stats = [
    { value: 200, suffix: "+", label: "Cinematic Projects" },
    { value: 50, suffix: "+", label: "Global Clients" },
    { value: 15, suffix: "", label: "Industry Awards" },
    { value: 10, suffix: " Yrs", label: "Editing Mastery" },
  ];

  return (
    <section className="py-24 bg-background border-y border-border relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[300px] bg-primary/5 blur-[120px] rounded-full pointer-events-none" />

      <div ref={ref} className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-12 md:gap-8 divide-x divide-border/0 md:divide-border/50">
          {stats.map((stat, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.6, delay: idx * 0.1 }}
              className="text-center md:px-4"
            >
              <div className="text-5xl md:text-7xl font-display text-foreground mb-2 drop-shadow-[0_0_15px_rgba(245,166,35,0.2)]">
                {isInView ? (
                  <CountUp end={stat.value} duration={3} delay={0.2} />
                ) : (
                  "0"
                )}
                <span className="text-primary">{stat.suffix}</span>
              </div>
              <div className="text-sm font-medium tracking-[0.2em] text-muted-foreground uppercase">
                {stat.label}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
