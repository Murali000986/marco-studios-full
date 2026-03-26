import { motion } from "framer-motion";

const items = [
  "CINEMATIC EDITING",
  "COLOR GRADING",
  "VFX & MOTION",
  "SOUND DESIGN",
  "VISUAL STORYTELLING",
  "POST PRODUCTION",
  "FILM GRADING",
  "MASTERFUL PACING",
];

function MarqueeTrack({ reverse = false }: { reverse?: boolean }) {
  const doubled = [...items, ...items];

  return (
    <div className="overflow-hidden">
      <motion.div
        className="flex gap-8 whitespace-nowrap"
        animate={{ x: reverse ? ["0%", "50%"] : ["0%", "-50%"] }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: "linear",
        }}
      >
        {doubled.map((item, i) => (
          <span key={i} className="flex items-center gap-8 shrink-0">
            <span className="font-display text-2xl md:text-3xl tracking-widest text-foreground/30 uppercase">
              {item}
            </span>
            <span className="text-primary text-2xl shrink-0">✦</span>
          </span>
        ))}
      </motion.div>
    </div>
  );
}

export function Marquee() {
  return (
    <div className="py-8 bg-card border-y border-border overflow-hidden space-y-4">
      <MarqueeTrack />
      <MarqueeTrack reverse />
    </div>
  );
}
