import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { Volume1, Volume2, VolumeX } from "lucide-react";
import videoSrc from "../Home.mp4";

function VideoAmbient({ src }: { src: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const ambientRef = useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [volume, setVolume] = useState(0.5);
  const [audioIntensity, setAudioIntensity] = useState(0);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);  
  const analyzerRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const animationIdRef = useRef<number | null>(null);

  // Initialize Audio Context and Nodes only once
  const initAudio = () => {
    if (!videoRef.current || audioCtxRef.current) return;

    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioCtxClass();
      const analyzer = audioCtx.createAnalyser();
      const source = audioCtx.createMediaElementSource(videoRef.current);

      source.connect(analyzer);
      analyzer.connect(audioCtx.destination);
      analyzer.fftSize = 64;

      audioCtxRef.current = audioCtx;
      analyzerRef.current = analyzer;
      sourceRef.current = source;
    } catch (err) {
      console.error("Failed to initialize audio analyzer:", err);
    }
  };

  // Analysis loop
  useEffect(() => {
    if (isMuted || !analyzerRef.current) {
      setAudioIntensity(0);
      return;
    }

    const analyzer = analyzerRef.current;
    const bufferLength = analyzer.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const updateIntensity = () => {
      analyzer.getByteFrequencyData(dataArray);
      let sum = 0;
      for (let i = 0; i < bufferLength; i++) {
        sum += dataArray[i];
      }
      const average = sum / bufferLength;
      setAudioIntensity((average / 128) * volume);
      animationIdRef.current = requestAnimationFrame(updateIntensity);
    };

    updateIntensity();
    return () => {
      if (animationIdRef.current) cancelAnimationFrame(animationIdRef.current);
    };
  }, [isMuted, volume]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      audioCtxRef.current?.close();
      if (animationIdRef.current) cancelAnimationFrame(animationIdRef.current);
    };
  }, []);

  // Interaction Sound Effect
  const playInteractionSound = (frequency = 440, type: OscillatorType = "sine", duration = 0.05) => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      osc.type = type;
      osc.frequency.setValueAtTime(frequency, audioCtx.currentTime);
      
      gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
      
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {
      console.error("Audio synth error", e);
    }
  };

  // Sync volume with video element
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = volume;
    }
  }, [volume]);

  return (
    <div className="relative group perspective-1000">
      {/* Ambient Light (Blurred copy) */}
      <motion.div 
        className="absolute inset-0 z-0 blur-[60px] opacity-60 scale-110 pointer-events-none"
        style={{ 
          filter: `blur(80px) brightness(${1 + audioIntensity * 0.5})`,
          scale: 1.05 + audioIntensity * 0.05
        }}
      >
        <video
          ref={ambientRef}
          src={src}
          muted
          loop
          playsInline
          className="w-full h-full object-cover"
        />
      </motion.div>

      {/* Main Video Container */}
      <div className="relative z-10 rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-black">
        <video
          ref={videoRef}
          src={src}
          autoPlay
          muted={isMuted}
          loop
          playsInline
          className="w-full aspect-video object-cover"
        />
        
        {/* Controls Overlay */}
        <div className="absolute bottom-6 right-6 flex items-center gap-4">
          <motion.div 
            className="flex items-center gap-3 px-4 py-2 rounded-full bg-black/40 backdrop-blur-xl border border-white/10"
            initial={false}
            animate={{ width: showVolumeSlider ? "auto" : "48px" }}
            onMouseEnter={() => setShowVolumeSlider(true)}
            onMouseLeave={() => setShowVolumeSlider(false)}
          >
            <button
              onClick={() => {
                const newMute = !isMuted;
                setIsMuted(newMute);
                if (!newMute) {
                  initAudio();
                  audioCtxRef.current?.resume();
                }
                playInteractionSound(newMute ? 440 : 660, "sine", 0.1);
              }}
              onMouseEnter={() => playInteractionSound(880, "sine", 0.02)}
              className="text-white hover:text-primary transition-colors flex-shrink-0"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-5 h-5" />
              ) : volume < 0.5 ? (
                <Volume1 className="w-5 h-5" />
              ) : (
                <Volume2 className="w-5 h-5" />
              )}
            </button>
            
            <AnimatePresence>
              {showVolumeSlider && (
                <motion.div
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 100 }}
                  exit={{ opacity: 0, width: 0 }}
                  className="flex items-center overflow-hidden"
                >
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={volume}
                    onMouseEnter={() => playInteractionSound(1000, "sine", 0.01)}
                    onChange={(e) => {
                      const v = parseFloat(e.target.value);
                      setVolume(v);
                      if (v > 0) setIsMuted(false);
                    }}
                    className="w-full accent-primary h-1 bg-white/20 rounded-lg cursor-pointer"
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles: {
      x: number; y: number; vx: number; vy: number; size: number; alpha: number;
    }[] = [];

    for (let i = 0; i < 120; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        size: Math.random() * 2 + 0.5,
        alpha: Math.random() * 0.6 + 0.1,
      });
    }

    let animId: number;
    function draw() {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(245,166,35,${p.alpha})`;
        ctx.fill();
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x, dy = p.y - q.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(245,166,35,${0.07 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.5; ctx.stroke();
          }
        }
      }
      animId = requestAnimationFrame(draw);
    }
    draw();

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);
    return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", handleResize); };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" style={{ opacity: 0.8 }} />;
}

function SplitText({ text, className, delay = 0 }: { text: string; className?: string; delay?: number }) {
  const chars = text.split("");
  return (
    <span className={className} style={{ display: "inline-block" }}>
      {chars.map((char, i) => (
        <motion.span
          key={i}
          style={{ display: "inline-block", whiteSpace: char === " " ? "pre" : "normal" }}
          initial={{ y: "110%", opacity: 0, rotateX: -60 }}
          animate={{ y: "0%", opacity: 1, rotateX: 0 }}
          transition={{
            duration: 0.7,
            delay: delay + i * 0.04,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          {char === " " ? "\u00A0" : char}
        </motion.span>
      ))}
    </span>
  );
}

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section ref={sectionRef} className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-background py-32 lg:py-0">
      {/* Particle background */}
      <div className="absolute inset-0 z-0">
        <ParticleField />
      </div>

      {/* Rotating rings */}
      <div className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none opacity-20 lg:opacity-100">
        {[300, 500, 700, 900].map((size, i) => (
          <motion.div
            key={size}
            className="absolute rounded-full border border-primary/20"
            style={{ width: size, height: size, left: "50%", top: "50%", x: "-50%", y: "-50%" }}
            animate={{ rotate: i % 2 === 0 ? 360 : -360 }}
            transition={{ duration: 20 + i * 15, repeat: Infinity, ease: "linear" }}
          />
        ))}
      </div>

      {/* Gradient overlay */}
      <div className="absolute inset-0 z-0 bg-gradient-to-b from-background/50 via-background/40 to-background pointer-events-none" />

      {/* Main Content Layout */}
      <motion.div style={{ y, opacity }} className="relative z-10 w-full max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          
          {/* LEFT SIDE: Video with Ambient Light */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="order-2 lg:order-1"
          >
            <VideoAmbient src={videoSrc} />
          </motion.div>

          {/* RIGHT SIDE: Text Content */}
          <div className="flex flex-col items-center lg:items-start text-center lg:text-left order-1 lg:order-2">
            
            {/* Badge line */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="mb-8"
            >
              <span className="inline-flex items-center gap-3 text-primary font-medium tracking-[0.3em] uppercase text-xs md:text-sm">
                <span className="w-8 h-px bg-primary inline-block" />
                A Premium Editing Agency
              </span>
            </motion.div>

            {/* Split text heading */}
            <h1 className="text-5xl sm:text-7xl md:text-8xl font-display leading-[0.9] text-foreground mb-8">
              <div className="overflow-hidden">
                <SplitText text="CRAFTING" delay={0.2} />
              </div>
              <div className="overflow-hidden">
                <SplitText
                  text="CINEMATIC"
                  delay={0.5}
                  className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-yellow-200 to-primary"
                />
              </div>
              <div className="overflow-hidden">
                <SplitText text="WORLDS" delay={0.8} />
              </div>
            </h1>

            <motion.p
              className="max-w-xl text-muted-foreground text-lg font-light mb-12"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 1.3 }}
            >
              We transform raw footage into breathtaking visual experiences. Expert
              color grading, invisible VFX, and masterful storytelling.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1.6 }}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-8"
            >
              <a
                href="#showcase"
                className="group relative inline-flex items-center justify-center px-10 py-5 font-display text-xl tracking-wider text-background bg-primary overflow-hidden transition-all duration-300 hover:scale-105"
              >
                <div className="absolute inset-0 w-0 bg-white transition-all duration-[250ms] ease-out group-hover:w-full" />
                <span className="relative text-background flex items-center gap-2">
                  VIEW OUR REEL
                  <svg className="w-5 h-5 transform group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </span>
              </a>
              <a
                href="#services"
                className="font-medium text-xs tracking-[0.3em] uppercase text-muted-foreground hover:text-primary transition-colors border-b border-transparent hover:border-primary pb-0.5"
              >
                Our Services
              </a>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-10 text-muted-foreground hidden lg:flex"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
      >
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          className="flex flex-col items-center gap-1"
        >
          <div className="w-[1px] h-12 bg-gradient-to-b from-primary to-transparent" />
        </motion.div>
      </motion.div>
    </section>
  );
}
