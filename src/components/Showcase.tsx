import { useRef, useState, useEffect } from "react";
import { motion, useInView, useScroll, useTransform, AnimatePresence, useMotionValue, useSpring } from "framer-motion";
import { Play, ArrowUpRight, X, ChevronLeft, ChevronRight } from "lucide-react";
import img1 from "../images/1.webp";
import img2 from "../images/2.webp";
import img3 from "../images/3.webp";
import img4 from "../images/4.webp";
import img5 from "../images/5.webp";

const projects = [
  {
    id: 1,
    title: "NEON DREAMS",
    category: "Music Video",
    year: "2024",
    duration: "04:22",
    tag: "FEATURED",
    image: "https://img.youtube.com/vi/slakRduTlcM/maxresdefault.jpg",
    videoUrl: "https://www.youtube.com/embed/slakRduTlcM",
  },
  {
    id: 2,
    title: "CHROME & SHADOW",
    category: "Brand Film",
    year: "2023",
    duration: "03:40",
    tag: "TRENDING",
    image: "https://img.youtube.com/vi/1kKzmIDbSVw/maxresdefault.jpg",
    videoUrl: "https://www.youtube.com/embed/1kKzmIDbSVw",
  },
  {
    id: 3,
    title: "THE ARCHITECT",
    category: "Commercial",
    year: "2023",
    duration: "02:15",
    tag: "CANNES 2023",
    image: "https://img.youtube.com/vi/V_2se3KpRm4/maxresdefault.jpg",
    videoUrl: "https://www.youtube.com/embed/V_2se3KpRm4",
  },
  {
    id: 4,
    title: "WILDERNESS",
    category: "Documentary",
    year: "2023",
    duration: "28:00",
    tag: "NETFLIX PICK",
    image: img4,
    videoUrl: "",
  },
  {
    id: 5,
    title: "ECHOES OF TOMORROW",
    category: "Short Film",
    year: "2024",
    duration: "12:48",
    tag: "AWARD WINNER",
    image: img5,
    videoUrl: "",
  },
];

function FilmStripCard({ project, index, onPlay }: { project: typeof projects[0]; index: number; onPlay: (url: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-60px" });
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={isInView ? { opacity: 1, scale: 1 } : {}}
      transition={{ duration: 0.8, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex-shrink-0 cursor-pointer select-none"
      style={{ width: "clamp(280px, 35vw, 450px)" }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => project.videoUrl && onPlay(project.videoUrl)}
    >
      {/* Film-strip perforations top */}
      <div className="flex gap-[6px] px-[6px] mb-[3px] opacity-40">
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className="h-[8px] flex-1 rounded-sm bg-white/10" />
        ))}
      </div>

      {/* Card image area */}
      <div className="relative overflow-hidden group/img rounded-sm shadow-2xl" style={{ aspectRatio: "16/10" }}>
        {/* Image */}
        <motion.img
          src={project.image}
          alt={project.title}
          className="w-full h-full object-cover pointer-events-none"
          animate={{ scale: hovered ? 1.05 : 1 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        />

        {/* Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent z-10" />
        <div 
          className="absolute inset-0 bg-primary/10 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-700"
          style={{ mixBlendMode: 'overlay' }}
        />

        {/* Play button */}
        <motion.div
          className="absolute inset-0 z-20 flex items-center justify-center"
          animate={{ opacity: hovered ? 1 : 0 }}
        >
          <div className="w-16 h-16 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-center transform group-hover:scale-110 transition-transform duration-500">
            <Play className="w-6 h-6 text-white fill-white ml-1" />
          </div>
        </motion.div>

        {/* Tag */}
        <div className="absolute top-4 left-4 z-20">
          <span className="text-[10px] font-bold tracking-[0.2em] px-2 py-1 bg-primary text-background rounded-sm">
            {project.tag}
          </span>
        </div>
      </div>

      {/* Film-strip perforations bottom */}
      <div className="flex gap-[6px] px-[6px] mt-[3px] opacity-40">
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className="h-[8px] flex-1 rounded-sm bg-white/10" />
        ))}
      </div>

      {/* Info Container */}
      <div className="mt-6 flex justify-between items-start">
        <div>
          <p className="text-[10px] tracking-[.3em] font-bold text-primary mb-1 uppercase">{project.category}</p>
          <h4 className="font-display text-2xl text-foreground group-hover:text-primary transition-colors duration-300">{project.title}</h4>
        </div>
        <div className="text-right">
          <p className="font-mono text-[10px] text-white/30 tracking-widest mb-1">{project.year}</p>
          <p className="font-mono text-[10px] text-white/50">{project.duration}</p>
        </div>
      </div>
    </motion.div>
  );
}

export function Showcase() {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null);
  const [dragConstraints, setDragConstraints] = useState(0);
  const dragX = useMotionValue(0);
  const springX = useSpring(dragX, { stiffness: 100, damping: 20 });
  
  const headerRef = useRef(null);
  const isHeaderInView = useInView(headerRef, { once: true, margin: "-100px" });

  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current && scrollRef.current) {
        setDragConstraints(containerRef.current.offsetWidth - scrollRef.current.scrollWidth);
      }
    };
    
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const moveSlider = (direction: 'next' | 'prev') => {
    const moveAmount = 400;
    const currentX = dragX.get();
    let newX = direction === 'next' ? currentX - moveAmount : currentX + moveAmount;
    newX = Math.max(Math.min(newX, 0), dragConstraints);
    dragX.set(newX);
  };

  const progress = useTransform(dragX, [0, dragConstraints], [0, 100]);

  return (
    <section id="showcase" className="py-32 relative overflow-hidden bg-[#050505]">
      {/* Background patterns */}
      <div className="absolute inset-0 opacity-20 pointer-events-none" 
        style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.05) 1px, transparent 0)', backgroundSize: '40px 40px' }} />

      <div ref={headerRef} className="max-w-7xl mx-auto px-6 md:px-12 mb-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-10">
          <div>
            <motion.p
              className="text-primary font-bold tracking-[0.4em] uppercase text-xs mb-6 flex items-center gap-4"
              initial={{ opacity: 0, x: -20 }}
              animate={isHeaderInView ? { opacity: 1, x: 0 } : {}}
            >
              <span className="w-10 h-px bg-primary" />
              Selected Works
            </motion.p>
            <motion.h3
              className="font-display text-foreground leading-[0.85]"
              style={{ fontSize: "clamp(3.5rem, 10vw, 8rem)" }}
              initial={{ opacity: 0, y: 30 }}
              animate={isHeaderInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.2 }}
            >
              OUR <span className="text-transparent" style={{ WebkitTextStroke: "1.5px rgba(255,255,255,0.15)" }}>REEL</span>
            </motion.h3>
          </div>
          
          <motion.div 
            className="md:text-right"
            initial={{ opacity: 0 }} 
            animate={isHeaderInView ? { opacity: 1 } : {}}
            transition={{ delay: 0.5 }}
          >
            <p className="text-muted-foreground/60 max-w-sm mb-6 leading-relaxed">
              Merging visual excellence with experimental storytelling to create timeless digital experiences.
            </p>
            <div className="flex items-center md:justify-end gap-3">
              <button 
                onClick={() => moveSlider('prev')}
                className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center hover:bg-primary hover:text-background transition-all duration-300"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button 
                 onClick={() => moveSlider('next')}
                 className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center hover:bg-primary hover:text-background transition-all duration-300"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Draggable Slider Container */}
      <div ref={containerRef} className="relative select-none cursor-grab active:cursor-grabbing">
        <motion.div
           ref={scrollRef}
           drag="x"
           dragConstraints={{ left: dragConstraints, right: 0 }}
           dragElastic={0.15}
           dragMomentum={true}
           style={{ x: springX }}
           className="flex gap-8 px-6 md:px-12"
        >
          {projects.map((project, idx) => (
            <FilmStripCard 
              key={project.id} 
              project={project} 
              index={idx} 
              onPlay={(url) => setSelectedVideo(url)} 
            />
          ))}
          {/* spacer for end of list */}
          <div className="w-20 md:w-40 flex-shrink-0" />
        </motion.div>
      </div>

      {/* Progress Bar Container */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 mt-20 flex items-center gap-8">
        <div className="flex-1 h-px bg-white/5 relative">
          <motion.div 
             className="absolute inset-y-0 left-0 bg-primary shadow-[0_0_15px_rgba(245,166,35,0.4)]"
             style={{ width: progress.get() + "%" }}
          />
        </div>
        <div className="flex items-center gap-4 text-[10px] tracking-[.3em] font-bold text-white/20 uppercase">
          <span>01</span>
          <div className="w-8 h-px bg-white/10" />
          <span>{projects.length < 10 ? `0${projects.length}` : projects.length}</span>
        </div>
      </div>

      {/* Video Modal */}
      <AnimatePresence>
        {selectedVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-2xl p-4 md:p-8"
            onClick={() => setSelectedVideo(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, rotateX: 20 }}
              animate={{ scale: 1, opacity: 1, rotateX: 0 }}
              exit={{ scale: 0.9, opacity: 0, rotateX: -20 }}
              className="relative w-full max-w-6xl aspect-video rounded-2xl overflow-hidden shadow-2xl bg-black border border-white/10"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setSelectedVideo(null)}
                className="absolute top-6 right-6 z-10 p-2 rounded-full bg-black/40 text-white hover:bg-primary hover:text-background transition-all"
              >
                <X className="w-6 h-6" />
              </button>
              <iframe
                src={`${selectedVideo}?autoplay=1`}
                className="w-full h-full border-0"
                allow="autoplay; encrypted-media"
                allowFullScreen
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
