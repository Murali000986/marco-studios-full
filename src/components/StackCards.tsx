import { useEffect, useRef, useState, useCallback } from "react";
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence, animate } from "framer-motion";
import img1 from "../images/1.webp";
import img2 from "../images/2.webp";
import img3 from "../images/3.webp";
import img4 from "../images/4.webp";
import img5 from "../images/5.webp";

// ─── Sample cinematic images ────────────────────────────────────────────────
const CARD_IMAGES = [
  {
    src: img1,
    label: "NEON DREAMS",
    sub: "Music Video · 2024",
  },
  {
    src: img2,
    label: "CHROME & SHADOW",
    sub: "Brand Film · 2023",
  },
  {
    src: img3,
    label: "THE ARCHITECT",
    sub: "Commercial · 2023",
  },
  {
    src: img4,
    label: "WILDERNESS",
    sub: "Documentary · 2023",
  },
  {
    src: img5,
    label: "ECHOES OF TOMORROW",
    sub: "Short Film · 2024",
  },
];

// Preset rotation/offset for each position in the stack (index 0 = front)
const STACK_PRESETS = [
  { rotate:  0,   scale: 1,    y:  0,  x:  0  },
  { rotate: -4,   scale: 0.96, y:  8,  x: -6  },
  { rotate:  5,   scale: 0.92, y: 16,  x:  8  },
  { rotate: -7,   scale: 0.88, y: 24,  x: -4  },
  { rotate:  3,   scale: 0.84, y: 32,  x:  6  },
];

const CARD_W = 300;
const CARD_H = 400;
const DRAG_THRESHOLD = 80; // px needed to trigger a card throw

// ─── Single draggable card ───────────────────────────────────────────────────
function DraggableCard({
  image,
  stackIndex,   // 0 = front
  total,
  onThrow,
  isTop,
}: {
  image: typeof CARD_IMAGES[0];
  stackIndex: number;
  total: number;
  onThrow: (direction: "front" | "back") => void;
  isTop: boolean;
}) {
  const preset = STACK_PRESETS[Math.min(stackIndex, STACK_PRESETS.length - 1)];

  // Drag motion values
  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);

  // Mouse position for 3-D tilt (only active on top card)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateX = useTransform(mouseY, [-CARD_H / 2, CARD_H / 2], [12, -12]);
  const rotateY = useTransform(mouseX, [-CARD_W / 2, CARD_W / 2], [-12, 12]);
  const glareX = useTransform(mouseX, [-CARD_W / 2, CARD_W / 2], ["0%", "100%"]);
  const glareY = useTransform(mouseY, [-CARD_H / 2, CARD_H / 2], ["0%", "100%"]);

  const cardRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!isTop || isDragging.current) return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set(e.clientX - rect.left - CARD_W / 2);
    mouseY.set(e.clientY - rect.top  - CARD_H / 2);
  }, [isTop, mouseX, mouseY]);

  const handleMouseLeave = useCallback(() => {
    mouseX.set(0);
    mouseY.set(0);
  }, [mouseX, mouseY]);

  // Spring-smooth the stack position
  const springRotate = useSpring(preset.rotate, { stiffness: 180, damping: 22 });
  const springScale  = useSpring(preset.scale,  { stiffness: 180, damping: 22 });
  const springY_pos  = useSpring(preset.y,      { stiffness: 180, damping: 22 });
  const springX_pos  = useSpring(preset.x,      { stiffness: 180, damping: 22 });

  useEffect(() => {
    springRotate.set(preset.rotate);
    springScale.set(preset.scale);
    springY_pos.set(preset.y);
    springX_pos.set(preset.x);
  }, [preset.rotate, preset.scale, preset.x, preset.y, springRotate, springScale, springX_pos, springY_pos]);

  const zIndex = total - stackIndex;
  const opacity = stackIndex >= STACK_PRESETS.length ? 0 : 1;

  return (
    <motion.div
      ref={cardRef}
      className="absolute"
      style={{
        width: CARD_W,
        height: CARD_H,
        zIndex,
        opacity,
        rotateZ: springRotate,
        scale: springScale,
        x: springX_pos,
        y: springY_pos,
        perspective: 800,
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* 3-D tilt wrapper — only applies to top card */}
      <motion.div
        className="w-full h-full"
        style={{
          rotateX: isTop ? rotateX : 0,
          rotateY: isTop ? rotateY : 0,
          transformStyle: "preserve-3d",
        }}
      >
        {/* Draggable inner card */}
        <motion.div
          drag={isTop ? "x" : false} // Force x-only drag to make swipe more predictable
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.2}
          style={{
            x: dragX,
            y: dragY,
            touchAction: isTop ? "none" : "auto", // CRITICAL for mobile swiping
            cursor: isTop ? "grab" : "default",
            width: "100%",
            height: "100%",
            position: "relative",
            zIndex: isTop ? 100 : 1, // Ensure top card stays above others during drag
            borderRadius: 12,
            overflow: "hidden",
            boxShadow: isTop
              ? "0 30px 80px rgba(0,0,0,0.8), 0 0 40px rgba(245,166,35,0.12), 0 0 0 1px rgba(255,255,255,0.06)"
              : "0 16px 40px rgba(0,0,0,0.6)",
          }}
          whileDrag={{ cursor: "grabbing", scale: 1.04 }}
          onDragStart={() => { isDragging.current = true; mouseX.set(0); mouseY.set(0); }}
          onDragEnd={(_, info) => {
            isDragging.current = false;
            const threshold = DRAG_THRESHOLD;
            const x = info.offset.x;
            
            if (Math.abs(x) > threshold || Math.abs(info.velocity.x) > 500) {
              const direction = x > 0 ? "back" : "front";
              const targetX = x > 0 ? 1200 : -1200;

              // Animate off-screen
              animate(dragX, targetX, { duration: 0.4, ease: [0.32, 0.72, 0, 1] });
              animate(dragY, info.offset.y * 1.5, { duration: 0.4, ease: "easeOut" }).then(() => {
                onThrow(direction);
                // Reset local drag values after state update
                dragX.set(0);
                dragY.set(0);
              });
            } else {
              // Snap back if not thrown
              animate(dragX, 0, { type: "spring", stiffness: 400, damping: 25 });
              animate(dragY, 0, { type: "spring", stiffness: 400, damping: 25 });
            }
          }}
        >
          {/* ── Card image ── */}
          <img
            src={image.src}
            alt={image.label}
            className="w-full h-full object-cover select-none"
            draggable={false}
          />

          {/* Gradient overlay */}
          <div
            className="absolute inset-0"
            style={{ background: "linear-gradient(160deg, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.75) 100%)" }}
          />

          {/* Glare/shine — follows mouse on top card */}
          {isTop && (
            <motion.div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: "radial-gradient(circle at var(--gx) var(--gy), rgba(255,255,255,0.12) 0%, transparent 65%)",
                // @ts-ignore
                "--gx": glareX,
                "--gy": glareY,
              }}
            />
          )}

          {/* Scan-lines texture */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,0,0,0.04) 3px, rgba(0,0,0,0.04) 4px)",
            }}
          />

          {/* Corner brackets */}
          {isTop && (
            <div className="absolute inset-3 pointer-events-none">
              {/* TL */}
              <div className="absolute top-0 left-0 w-5 h-5 border-t border-l border-primary/60" />
              {/* TR */}
              <div className="absolute top-0 right-0 w-5 h-5 border-t border-r border-primary/60" />
              {/* BL */}
              <div className="absolute bottom-0 left-0 w-5 h-5 border-b border-l border-primary/60" />
              {/* BR */}
              <div className="absolute bottom-0 right-0 w-5 h-5 border-b border-r border-primary/60" />
            </div>
          )}

          {/* Label */}
          <div className="absolute bottom-0 left-0 right-0 p-5">
            <p className="font-display text-white text-xl leading-tight">{image.label}</p>
            <p className="text-white/50 text-xs tracking-widest mt-1 uppercase">{image.sub}</p>
          </div>

          {/* Drag hint on top card */}
          {isTop && (
            <div className="absolute top-4 right-4">
              <span
                className="text-[9px] font-bold tracking-[0.2em] uppercase px-2 py-1 rounded-full"
                style={{ background: "rgba(245,166,35,0.15)", color: "#f5a623", border: "1px solid rgba(245,166,35,0.3)" }}
              >
                DRAG
              </span>
            </div>
          )}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

// ─── Main StackCards component ───────────────────────────────────────────────
export function StackCards() {
  // `order` holds the card indices; order[0] = top card
  const [order, setOrder] = useState<number[]>(
    CARD_IMAGES.map((_, i) => i)
  );

  const [isPaused, setIsPaused] = useState(false);

  // Throw top card to the back
  const throwToBack = useCallback(() => {
    setOrder(prev => {
      const [first, ...rest] = prev;
      return [...rest, first];
    });
  }, []);

  // Pull last card to the front
  const throwToFront = useCallback(() => {
    setOrder(prev => {
      const last = prev[prev.length - 1];
      const rest = prev.slice(0, -1);
      return [last, ...rest];
    });
  }, []);

  const handleThrow = useCallback((direction: "front" | "back") => {
    if (direction === "back") throwToBack();
    else throwToFront();
    
    // Briefly pause auto-shuffle after manual interaction
    setIsPaused(true);
    setTimeout(() => setIsPaused(false), 8000);
  }, [throwToBack, throwToFront]);

  // Auto-shuffle every 4 s when idle
  useEffect(() => {
    if (isPaused) return;
    const id = setInterval(throwToBack, 4000);
    return () => clearInterval(id);
  }, [throwToBack, isPaused]);

  const headerRef = useRef(null);
  const isInView = useInView(headerRef, { once: true, margin: "-100px" });

  return (
    <section className="py-24 relative overflow-hidden" style={{ background: "hsl(240 10% 5%)" }}>

      {/* Ambient glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(245,166,35,0.05) 0%, transparent 70%)" }}
      />

      <div className="max-w-7xl mx-auto px-6 md:px-12">

        {/* Section header */}
        <div ref={headerRef} className="mb-16 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div>
            <motion.p
              className="text-primary font-bold tracking-[0.35em] text-xs uppercase mb-4"
              initial={{ opacity: 0, x: -20 }}
              animate={isInView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.6 }}
            >
              — Browse the Reel
            </motion.p>
            <motion.h3
              className="font-display text-foreground leading-none"
              style={{ fontSize: "clamp(2.5rem, 6vw, 5.5rem)" }}
              initial={{ clipPath: "inset(100% 0 0 0)", opacity: 0 }}
              animate={isInView ? { clipPath: "inset(0% 0 0 0)", opacity: 1 } : {}}
              transition={{ duration: 0.9, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            >
              FILM <span style={{ WebkitTextStroke: "1px rgba(255,255,255,0.2)", color: "transparent" }}>STACK</span>
            </motion.h3>
          </div>

          <motion.p
            className="text-white/35 text-sm max-w-xs leading-relaxed"
            initial={{ opacity: 0, y: 16 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            Drag the front card to cycle through our work. Cards auto-shuffle every few seconds.
          </motion.p>
        </div>

        {/* Stack + counter layout */}
        <div className="flex flex-col lg:flex-row items-center lg:items-start gap-16 lg:gap-24">

          {/* ── Card stack ── */}
          <motion.div
            className="relative flex-shrink-0"
            style={{ width: CARD_W, height: CARD_H }}
            initial={{ opacity: 0, y: 40 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            {/* Render from back to front */}
            {[...order].reverse().map((cardIndex, i) => {
              const stackPos = order.indexOf(cardIndex); // 0 = front
              return (
                <DraggableCard
                  key={cardIndex}
                  image={CARD_IMAGES[cardIndex]}
                  stackIndex={stackPos}
                  total={order.length}
                   onThrow={handleThrow}
                  isTop={stackPos === 0}
                />
              );
            })}
          </motion.div>

          {/* ── Side info panel ── */}
          <motion.div
            className="flex flex-col gap-10 lg:pt-8"
            initial={{ opacity: 0, x: 30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.35 }}
          >
            {/* Current card info */}
            <AnimatePresence mode="wait">
              <motion.div
                key={order[0]}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.35 }}
              >
                <p className="text-primary text-xs font-bold tracking-[0.3em] uppercase mb-2">
                  Now Viewing
                </p>
                <h4 className="font-display text-white text-4xl md:text-5xl leading-tight">
                  {CARD_IMAGES[order[0]].label}
                </h4>
                <p className="text-white/40 text-sm mt-2 tracking-widest uppercase">
                  {CARD_IMAGES[order[0]].sub}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Dot navigation */}
            <div className="flex gap-3 items-center">
              {CARD_IMAGES.map((_, i) => (
                <button
                  key={i}
                  onClick={() => {
                    // rotate until card i is on top
                    setOrder(prev => {
                      const pos = prev.indexOf(i);
                      return [...prev.slice(pos), ...prev.slice(0, pos)];
                    });
                  }}
                  className="transition-all duration-300"
                  style={{
                    width: order[0] === i ? 24 : 8,
                    height: 8,
                    borderRadius: 4,
                    background: order[0] === i ? "#f5a623" : "rgba(255,255,255,0.15)",
                  }}
                />
              ))}
            </div>

            {/* Instruction hint */}
            <div
              className="flex items-center gap-3 text-xs text-white/30 tracking-widest uppercase"
            >
              <div className="w-8 h-px bg-white/15" />
              Drag or swipe to explore
            </div>

            {/* Quick-shuffle button */}
            <button
              onClick={throwToBack}
              className="group flex items-center gap-3 text-sm font-bold tracking-[0.2em] uppercase text-white/40 hover:text-primary transition-colors self-start"
            >
              <motion.span
                className="text-lg"
                animate={{ rotate: 0 }}
                whileHover={{ rotate: 180 }}
                transition={{ duration: 0.4 }}
              >
                ↻
              </motion.span>
              Next Film
            </button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// ─── useInView (local copy so no extra import needed) ────────────────────────
function useInView(ref: React.RefObject<Element | null>, options?: { once?: boolean; margin?: string }) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (options?.once) obs.disconnect();
        } else if (!options?.once) {
          setInView(false);
        }
      },
      { rootMargin: options?.margin ?? "0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [ref, options?.margin, options?.once]);
  return inView;
}
