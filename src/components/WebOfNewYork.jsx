import { useState, useRef } from "react"
import { motion, AnimatePresence, useReducedMotion } from "framer-motion"
import { ArrowLeft } from "lucide-react"

const NODES = [
  {
    id: "hero",
    label: "HERO",
    x: 28,
    y: 32,
    title: "EVERY HERO HAS A CHOICE.",
    body: "The mask may hide the face. It never hides the responsibility.",
  },
  {
    id: "city",
    label: "CITY",
    x: 72,
    y: 30,
    title: "EVERY CITY HAS A STORY.",
    body: "New York doesn't sleep. It watches. It remembers.",
  },
  {
    id: "threat",
    label: "THREAT",
    x: 26,
    y: 70,
    title: "SOME STORIES AREN'T MEANT TO BE TOLD.",
    body: "The city is changing.",
  },
  {
    id: "legacy",
    label: "LEGACY",
    x: 74,
    y: 68,
    title: "THE MASK IS BIGGER THAN THE MAN.",
    body: "Every hero leaves something behind.",
  },
]

const CENTER = { x: 50, y: 50 }

export default function WebOfNewYork() {
  const [selected, setSelected] = useState(null)
  const [parallax, setParallax] = useState({ x: 0, y: 0 })
  const reduce = useReducedMotion()
  const ref = useRef(null)

  const active = NODES.find((n) => n.id === selected)

  const handleMouse = (e) => {
    if (reduce) return
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    const px = (e.clientX - rect.left) / rect.width - 0.5
    const py = (e.clientY - rect.top) / rect.height - 0.5
    setParallax({ x: px * 3, y: py * 3 })
  }

  return (
    <section
      id="web"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black py-24"
      ref={ref}
      onMouseMove={handleMouse}
      onMouseLeave={() => setParallax({ x: 0, y: 0 })}
    >
      <div className="pointer-events-none absolute left-1/2 top-16 z-10 -translate-x-1/2 px-6 text-center">
        <p className="label-mono text-xs text-accent">SECTION 04 / THE WEB</p>
        <h2 className="text-cinematic mt-2 text-4xl text-foreground sm:text-5xl md:text-6xl">
          THE WEB OF NEW YORK
        </h2>
      </div>

      {/* The web */}
      <motion.div
        className="relative aspect-square w-full max-w-2xl"
        animate={{ x: parallax.x * 4, y: parallax.y * 4 }}
        transition={{ type: "spring", stiffness: 60, damping: 20 }}
      >
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" aria-hidden="true">
          {/* Radial strands from center to nodes */}
          {NODES.map((n, i) => (
            <motion.line
              key={`spoke-${n.id}`}
              x1={CENTER.x}
              y1={CENTER.y}
              x2={n.x}
              y2={n.y}
              stroke={selected === n.id ? "#E50914" : "#2a2a2a"}
              strokeWidth="0.3"
              initial={{ pathLength: 0, opacity: 0 }}
              whileInView={{ pathLength: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1, delay: i * 0.15 }}
            />
          ))}
          {/* Connecting web ring between nodes */}
          {NODES.map((n, i) => {
            const next = NODES[(i + 1) % NODES.length]
            return (
              <motion.line
                key={`ring-${n.id}`}
                x1={n.x}
                y1={n.y}
                x2={next.x}
                y2={next.y}
                stroke="#1c1c1c"
                strokeWidth="0.2"
                initial={{ pathLength: 0, opacity: 0 }}
                whileInView={{ pathLength: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.2, delay: 0.6 + i * 0.15 }}
              />
            )
          })}
          {/* Inner concentric web rings */}
          {[12, 22].map((r, ri) => (
            <motion.circle
              key={`c-${r}`}
              cx={CENTER.x}
              cy={CENTER.y}
              r={r}
              fill="none"
              stroke="#161616"
              strokeWidth="0.2"
              initial={{ scale: 0, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1, delay: 1 + ri * 0.2 }}
              style={{ transformOrigin: "50px 50px" }}
            />
          ))}
        </svg>

        {/* Center core */}
        <span
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: "50%", top: "50%" }}
        >
          <span className="block h-3 w-3 rounded-full bg-accent shadow-[0_0_20px_6px_rgba(229,9,20,0.5)]" />
        </span>

        {/* Nodes */}
        {NODES.map((n) => (
          <button
            key={n.id}
            onClick={() => setSelected(n.id)}
            className="group absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-2"
            style={{ left: `${n.x}%`, top: `${n.y}%` }}
            aria-label={`Open ${n.label}`}
          >
            <span className="relative flex h-5 w-5 items-center justify-center">
              <span className="absolute h-5 w-5 rounded-full border border-accent/40 transition-all duration-300 group-hover:scale-150 group-hover:border-accent" />
              <span className="h-2.5 w-2.5 rounded-full bg-foreground transition-colors duration-300 group-hover:bg-accent" />
            </span>
            <span className="label-mono text-[10px] text-muted transition-colors duration-300 group-hover:text-foreground md:text-xs">
              {n.label}
            </span>
          </button>
        ))}
      </motion.div>

      {/* Content overlay */}
      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/92 px-6 text-center backdrop-blur-sm"
          >
            <motion.p
              initial={{ opacity: 0, y: 30, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="label-mono mb-6 text-xs text-accent"
            >
              {active.label}
            </motion.p>
            <motion.h3
              initial={{ opacity: 0, y: 30, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.9, delay: 0.2 }}
              className="text-cinematic max-w-3xl text-balance text-4xl text-foreground sm:text-5xl md:text-7xl"
            >
              {active.title}
            </motion.h3>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.4 }}
              className="mt-6 max-w-md text-pretty text-sm leading-relaxed text-muted md:text-base"
            >
              {active.body}
            </motion.p>
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              onClick={() => setSelected(null)}
              className="label-mono mt-12 flex items-center gap-2 border border-white/15 px-6 py-3 text-xs text-foreground transition-colors hover:border-accent hover:text-accent"
            >
              <ArrowLeft size={14} /> RETURN TO THE WEB
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
