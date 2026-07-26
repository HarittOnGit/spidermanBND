import { motion } from "framer-motion"
import { Play, RotateCcw } from "lucide-react"
import sunrise from "../assets/spider-man/sunrise-rooftop.png"
import Particles from "./Particles.jsx"
import { fadeUp, inView } from "../lib/motion.js"

export default function FinalReveal() {
  const scrollTop = () => window.scrollTo({ top: 0, behavior: "smooth" })

  return (
    <section id="final" className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-ink py-24">
      <div className="absolute inset-0">
        <img
          src={sunrise || "/placeholder.svg"}
          alt="A hero silhouette standing on a rooftop at sunrise above New York City"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-ink/30" />
      </div>

      <Particles count={40} color="245, 200, 150" />

      <div className="relative z-10 mx-auto max-w-4xl px-6 text-center">
        <motion.p
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={inView}
          className="text-cinematic text-4xl text-foreground sm:text-5xl md:text-7xl"
        >
          EVERY NIGHT ENDS.
        </motion.p>
        <motion.p
          variants={fadeUp}
          custom={1}
          initial="hidden"
          whileInView="show"
          viewport={inView}
          className="text-cinematic mt-3 text-4xl text-foreground sm:text-5xl md:text-7xl"
        >
          EVERY HERO GETS A NEW DAY.
        </motion.p>

        <motion.div
          variants={fadeUp}
          custom={2}
          initial="hidden"
          whileInView="show"
          viewport={inView}
          className="mt-16"
        >
          <h2 className="text-cinematic text-7xl leading-none text-foreground sm:text-8xl md:text-[10rem]">
            SPIDER-MAN
          </h2>
          <p className="text-cinematic -mt-2 text-3xl text-accent sm:text-4xl md:text-6xl">
            BRAND NEW DAY
          </p>
          <p className="label-mono mt-6 text-xs text-muted md:text-sm">COMING SOON</p>
        </motion.div>

        <motion.div
          variants={fadeUp}
          custom={3}
          initial="hidden"
          whileInView="show"
          viewport={inView}
          className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row"
        >
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault()
              scrollTop()
            }}
            className="label-mono flex items-center gap-2 border border-accent bg-accent px-8 py-4 text-xs text-ink transition-colors hover:bg-transparent hover:text-accent"
          >
            <Play size={14} /> WATCH THE TRAILER
          </a>
          <button
            onClick={scrollTop}
            className="label-mono flex items-center gap-2 border border-white/20 px-8 py-4 text-xs text-foreground transition-colors hover:border-foreground"
          >
            <RotateCcw size={14} /> EXPERIENCE AGAIN
          </button>
        </motion.div>
      </div>

      <div className="relative z-10 mt-16 w-full px-6 text-center">
        <p className="label-mono text-[10px] text-muted">A FAN-MADE CONCEPT EXPERIENCE</p>
        <p className="text-cinematic mt-4 text-2xl text-foreground md:text-3xl">THE CITY IS YOURS.</p>
      </div>
    </section>
  )
}
