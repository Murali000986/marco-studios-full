import { useEffect, useRef, useState } from "react";
import { motion, useSpring, AnimatePresence } from "framer-motion";

interface Rect { x: number; y: number; w: number; h: number }

export function Cursor() {
  const [mouse, setMouse] = useState({ x: -200, y: -200 });
  const [isHovering, setIsHovering] = useState(false);
  const [targetRect, setTargetRect] = useState<Rect | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const rafRef = useRef<number>(0);

  const springX = useSpring(-200, { stiffness: 120, damping: 18 });
  const springY = useSpring(-200, { stiffness: 120, damping: 18 });

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    setIsVisible(true);

    const onMove = (e: MouseEvent) => {
      setMouse({ x: e.clientX, y: e.clientY });
      springX.set(e.clientX);
      springY.set(e.clientY);
    };

    const onOver = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      const el = t.closest("a, button") as HTMLElement | null;
      const clickable = el || t.tagName === "A" || t.tagName === "BUTTON" || t.getAttribute("role") === "button";

      if (clickable && el) {
        const PAD = 8;
        const update = () => {
          const r = el.getBoundingClientRect();
          setTargetRect({ x: r.left - PAD, y: r.top - PAD, w: r.width + PAD * 2, h: r.height + PAD * 2 });
          rafRef.current = requestAnimationFrame(update);
        };
        rafRef.current = requestAnimationFrame(update);
        setIsHovering(true);
      } else {
        cancelAnimationFrame(rafRef.current);
        setIsHovering(false);
        setTargetRect(null);
      }
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseover", onOver);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseover", onOver);
      cancelAnimationFrame(rafRef.current);
    };
  }, [springX, springY]);

  if (!isVisible) return null;

  const BRACKET = 14;

  return (
    <>
      {/* ── Instant snapping dot (true cursor position) ── */}
      <motion.div
        className="fixed top-0 left-0 pointer-events-none z-[10000]"
        animate={{ x: mouse.x - 3, y: mouse.y - 3 }}
        transition={{ type: "tween", duration: 0 }}
      >
        <motion.div
          className="w-[6px] h-[6px] rounded-full"
          animate={{ backgroundColor: isHovering ? "#f5a623" : "#ffffff", scale: isHovering ? 0 : 1 }}
          transition={{ duration: 0.15 }}
        />
      </motion.div>

      {/* ── Lagging camera reticle ── */}
      <motion.div
        className="fixed top-0 left-0 pointer-events-none z-[9999]"
        style={{ x: springX, y: springY, translateX: "-50%", translateY: "-50%" }}
      >
        <motion.div
          animate={{ width: isHovering ? 0 : 44, height: isHovering ? 0 : 44, opacity: isHovering ? 0 : 1 }}
          transition={{ duration: 0.2 }}
          style={{ width: 44, height: 44 }}
        >
          <svg width={44} height={44} viewBox="0 0 44 44" fill="none">
            {/* Outer ring */}
            <circle cx="22" cy="22" r="20" stroke="rgba(245,166,35,0.25)" strokeWidth="0.8" />
            {/* Corner brackets */}
            <path d="M 5 13 L 5 5 L 13 5"   stroke="rgba(245,166,35,0.9)" strokeWidth="1.6" strokeLinecap="square" fill="none" />
            <path d="M 31 5 L 39 5 L 39 13"  stroke="rgba(245,166,35,0.9)" strokeWidth="1.6" strokeLinecap="square" fill="none" />
            <path d="M 5 31 L 5 39 L 13 39"  stroke="rgba(245,166,35,0.9)" strokeWidth="1.6" strokeLinecap="square" fill="none" />
            <path d="M 31 39 L 39 39 L 39 31" stroke="rgba(245,166,35,0.9)" strokeWidth="1.6" strokeLinecap="square" fill="none" />
            {/* Crosshair ticks */}
            <line x1="22" y1="7"  x2="22" y2="14" stroke="rgba(245,166,35,0.6)" strokeWidth="0.8" />
            <line x1="22" y1="30" x2="22" y2="37" stroke="rgba(245,166,35,0.6)" strokeWidth="0.8" />
            <line x1="7"  y1="22" x2="14" y2="22" stroke="rgba(245,166,35,0.6)" strokeWidth="0.8" />
            <line x1="30" y1="22" x2="37" y2="22" stroke="rgba(245,166,35,0.6)" strokeWidth="0.8" />
            {/* Center ring */}
            <circle cx="22" cy="22" r="3" stroke="rgba(245,166,35,0.9)" strokeWidth="0.8" fill="none" />
          </svg>
        </motion.div>
      </motion.div>

      {/* ── Button frame — camera brackets that lock onto the hovered element ── */}
      <AnimatePresence>
        {isHovering && targetRect && (
          <motion.div
            key="frame"
            className="fixed top-0 left-0 pointer-events-none z-[9998]"
            style={{ x: targetRect.x, y: targetRect.y, width: targetRect.w, height: targetRect.h }}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            <svg
              style={{ position: "absolute", inset: 0, overflow: "visible" }}
              width={targetRect.w}
              height={targetRect.h}
              viewBox={`0 0 ${targetRect.w} ${targetRect.h}`}
              fill="none"
            >
              {/* Animated bracket lines */}
              {/* Top-left */}
              <motion.path
                d={`M ${BRACKET} 0 L 0 0 L 0 ${BRACKET}`}
                stroke="#f5a623" strokeWidth="1.5" strokeLinecap="square"
                initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.25 }}
              />
              {/* Top-right */}
              <motion.path
                d={`M ${targetRect.w - BRACKET} 0 L ${targetRect.w} 0 L ${targetRect.w} ${BRACKET}`}
                stroke="#f5a623" strokeWidth="1.5" strokeLinecap="square"
                initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.25, delay: 0.03 }}
              />
              {/* Bottom-left */}
              <motion.path
                d={`M 0 ${targetRect.h - BRACKET} L 0 ${targetRect.h} L ${BRACKET} ${targetRect.h}`}
                stroke="#f5a623" strokeWidth="1.5" strokeLinecap="square"
                initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.25, delay: 0.06 }}
              />
              {/* Bottom-right */}
              <motion.path
                d={`M ${targetRect.w - BRACKET} ${targetRect.h} L ${targetRect.w} ${targetRect.h} L ${targetRect.w} ${targetRect.h - BRACKET}`}
                stroke="#f5a623" strokeWidth="1.5" strokeLinecap="square"
                initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.25, delay: 0.09 }}
              />
            </svg>
            <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at center, rgba(245,166,35,0.05) 0%, transparent 70%)" }} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
