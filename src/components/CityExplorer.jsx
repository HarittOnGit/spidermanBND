import { useState, useRef } from "react"
import { motion, AnimatePresence, useReducedMotion } from "framer-motion"
import aerial from "../assets/city/aerial-streets.png"
import { fadeUp, inView } from "../lib/motion.js"

const LOCATIONS = [
  { id: "midtown", name: "MIDTOWN", tagline: "THE HEART OF THE CITY", x: 52, y: 40 },
  { id: "queens", name: "QUEENS", tagline: "WHERE IT ALL BEGAN", x: 78, y: 62 },
  { id: "brooklyn", name: "BROOKLYN", tagline: "EVERY STREET HAS A STORY", x: 66, y: 82 },
  { id: "rooftops", name: "THE ROOFTOPS", tagline: "THE CITY'S HIGHEST POINT OF VIEW", x: 30, y: 28 },
]

export default function CityExplorer() {
  const [active, setActive] = useState(null)
  const [selected, setSelected] = useState(null)
  const reduce = useReducedMotion()
  const containerRef = useRef(null)

  const current = LOCATIONS.find((l) => l.id === active)

  const handleSelect = (id) => {
    setSelected(id)
    // Short web-inspired transition then return to the main city.
    window.setTimeout(() => setSelected(null), 900)
  }

  return (
    <section id="city" className="relative min-h-screen overflow-hidden bg-ink py-24 md:py-32">
      {/* Heading */}
      <div className="relative z-10 mx-auto max-w-6xl px-6 text-center md:px-10">
        <motion.p
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={inView}
          className="label-mono mb-4 text-xs text-accent"
        >
          SECTION 03 / THE CITY
        </motion.p>
        <motion.h2
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={inView}
          className="text-cinematic text-5xl text-foreground sm:text-6xl md:text-8xl"
        >
          NEW YORK NEVER SLEEPS
        </motion.h2>
        <motion.p
          variants={fadeUp}
          custom={1}
          initial="hidden"
          whileInView="show"
          viewport={inView}
          className="mx-auto mt-6 max-w-xl text-pretty text-sm leading-relaxed text-muted md:text-base"
        >
          Somewhere between the lights, the noise, and the chaos... someone is watching.
        </motion.p>
      </div>

      {/* Interactive map */}
      <div
        ref={containerRef}
        className="relative mx-auto mt-14 aspect-[16/10] w-full max-w-5xl overflow-hidden rounded-sm border border-white/5 px-6"
      >
        <motion.img
          src={aerial || "/placeholder.svg"}
          alt="Aerial view of New York City streets at night"
          className="absolute inset-0 h-full w-full object-cover"
          animate={reduce ? {} : { scale: active ? 1.08 : 1 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        />
        <div className="absolute inset-0 bg-ink/50" />
        <div className="absolute inset-0 vignette" />

        {/* Web connection line to active hotspot */}
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <AnimatePresence>
            {current && !reduce && (
              <motion.line
                key={current.id}
                x1="50" y1="100" x2={current.x} y2={current.y}
                stroke="#E50914"
                strokeWidth="0.25"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 0.8 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
              />
            )}
          </AnimatePresence>
        </svg>

        {/* Hotspots */}
        {LOCATIONS.map((loc) => (
          <button
            key={loc.id}
            onMouseEnter={() => setActive(loc.id)}
            onMouseLeave={() => setActive(null)}
            onFocus={() => setActive(loc.id)}
            onBlur={() => setActive(null)}
            onClick={() => handleSelect(loc.id)}
            className="group absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${loc.x}%`, top: `${loc.y}%` }}
            aria-label={`${loc.name}: ${loc.tagline}`}
          >
            <span className="relative flex h-4 w-4 items-center justify-center">
              <span className="absolute h-4 w-4 animate-ping rounded-full bg-accent/40" />
              <span className="h-2 w-2 rounded-full bg-accent transition-transform duration-300 group-hover:scale-150" />
            </span>
          </button>
        ))}

        {/* Info panel */}
        <AnimatePresence>
          {current && (
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.3 }}
              className="absolute bottom-4 left-4 z-10 border-l-2 border-accent bg-ink/70 px-5 py-4 backdrop-blur-sm md:bottom-6 md:left-6"
            >
              <p className="text-cinematic text-3xl text-foreground md:text-4xl">{current.name}</p>
              <p className="label-mono mt-1 text-[10px] text-muted md:text-xs">{current.tagline}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Web-inspired click transition overlay */}
        <AnimatePresence>
          {selected && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-20 flex items-center justify-center bg-ink/80"
            >
              <motion.svg
                className="h-40 w-40"
                viewBox="0 0 100 100"
                initial={{ rotate: -20, scale: 0.6 }}
                animate={{ rotate: 0, scale: 1 }}
                aria-hidden="true"
              >
                {[...Array(8)].map((_, i) => {
                  const angle = (i / 8) * Math.PI * 2
                  return (
                    <line
                      key={i}
                      x1="50" y1="50"
                      x2={50 + Math.cos(angle) * 50}
                      y2={50 + Math.sin(angle) * 50}
                      stroke="#E50914"
                      strokeWidth="0.5"
                    />
                  )
                })}
                {[14, 26, 38].map((r) => (
                  <circle key={r} cx="50" cy="50" r={r} fill="none" stroke="#F5F5F5" strokeWidth="0.3" opacity="0.5" />
                ))}
              </motion.svg>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <p className="label-mono mt-6 px-6 text-center text-[10px] text-muted">
        HOVER TO EXPLORE — TAP A LOCATION
      </p>
    </section>
  )
}
