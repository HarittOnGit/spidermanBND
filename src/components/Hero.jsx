import { useRef } from "react"
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion"
import { ChevronDown } from "lucide-react"
import skyline from "../assets/city/skyline-night.png"
import silhouette from "../assets/spider-man/rooftop-silhouette.jpg"
import heroFigure from "../assets/spider-man/hero-figure.jpg"
import Particles from "./Particles.jsx"

export default function Hero() {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  })

  // Cold open: skyline slowly pushes in, then fades to black.
  const skyScale = useTransform(scrollYProgress, [0, 0.32], [1.05, 1.35])
  const skyOpacity = useTransform(scrollYProgress, [0, 0.22, 0.32], [1, 1, 0])
  const coldTitleOpacity = useTransform(scrollYProgress, [0, 0.1, 0.2], [1, 1, 0])
  const heroLineOpacity = useTransform(scrollYProgress, [0.14, 0.22, 0.3], [0, 1, 0])

  // Thwip web line draws across the black transition.
  const thwipDraw = useTransform(scrollYProgress, [0.3, 0.4], [0, 1])
  const thwipOpacity = useTransform(scrollYProgress, [0.3, 0.34, 0.44, 0.5], [0, 1, 1, 0])

  // Silhouette reveal.
  const silOpacity = useTransform(scrollYProgress, [0.42, 0.52, 0.66, 0.72], [0, 1, 1, 0])
  const silScale = useTransform(scrollYProgress, [0.42, 0.72], [1.15, 1])
  const storyLineOpacity = useTransform(scrollYProgress, [0.5, 0.58, 0.66], [0, 1, 0])

  // Final title reveal.
  const figureOpacity = useTransform(scrollYProgress, [0.72, 0.82], [0, 1])
  const figureScale = useTransform(scrollYProgress, [0.72, 1], [1.2, 1])
  const titleOpacity = useTransform(scrollYProgress, [0.78, 0.88], [0, 1])
  const titleY = useTransform(scrollYProgress, [0.78, 0.9], [60, 0])

  return (
    <section id="hero" ref={ref} className="relative h-[400vh] bg-ink">
      <div className="sticky top-0 flex h-screen items-center justify-center overflow-hidden">
        {/* Cold open skyline */}
        <motion.div
          style={reduce ? {} : { scale: skyScale, opacity: skyOpacity }}
          className="absolute inset-0"
        >
          <img
            src={skyline || "/placeholder.svg"}
            alt="New York City skyline at night"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-ink/40" />
          <div className="absolute inset-0 vignette" />
        </motion.div>

        <Particles count={50} />

        {/* Cold open text */}
        <motion.div
          style={reduce ? {} : { opacity: coldTitleOpacity }}
          className="relative z-10 px-6 text-center"
        >
          <p className="label-mono mb-4 text-xs text-accent md:text-sm">11:47 PM</p>
          <h1 className="text-cinematic text-6xl text-foreground sm:text-7xl md:text-9xl">
            NEW YORK CITY
          </h1>
        </motion.div>

        {/* "Every city has a hero" mid line */}
        <motion.p
          style={reduce ? { opacity: 0 } : { opacity: heroLineOpacity }}
          className="text-cinematic absolute z-10 px-6 text-center text-4xl text-foreground sm:text-5xl md:text-7xl"
        >
          EVERY CITY HAS A HERO.
        </motion.p>

        {/* Thwip web line */}
        <motion.svg
          style={reduce ? { opacity: 0 } : { opacity: thwipOpacity }}
          className="absolute inset-0 z-20 h-full w-full"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <motion.line
            x1="-5" y1="20" x2="105" y2="80"
            stroke="#F5F5F5"
            strokeWidth="0.4"
            style={reduce ? {} : { pathLength: thwipDraw }}
          />
          <motion.line
            x1="105" y1="35" x2="-5" y2="70"
            stroke="#E50914"
            strokeWidth="0.3"
            style={reduce ? {} : { pathLength: thwipDraw }}
          />
        </motion.svg>

        {/* Silhouette reveal */}
        <motion.div
          style={reduce ? { opacity: 0 } : { opacity: silOpacity, scale: silScale }}
          className="absolute inset-0"
        >
          <img
            src={silhouette || "/placeholder.svg"}
            alt="A mysterious silhouette on a rooftop"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-ink/50" />
        </motion.div>

        <motion.p
          style={reduce ? { opacity: 0 } : { opacity: storyLineOpacity }}
          className="text-cinematic absolute z-10 max-w-3xl px-6 text-center text-4xl text-foreground sm:text-5xl md:text-7xl"
        >
          BUT EVERY HERO HAS A STORY.
        </motion.p>

        {/* Final hero figure + title */}
        <motion.div
          style={reduce ? { opacity: 0 } : { opacity: figureOpacity, scale: figureScale }}
          className="absolute inset-0"
        >
          <img
            src={heroFigure || "/placeholder.svg"}
            alt="Spider-Man perched high above the city"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-ink/60" />
        </motion.div>

        <motion.div
          style={reduce ? { opacity: 0 } : { opacity: titleOpacity, y: titleY }}
          className="absolute bottom-16 z-10 w-full px-6 text-center md:bottom-24"
        >
          <h2 className="text-cinematic text-7xl leading-none text-foreground sm:text-8xl md:text-[11rem]">
            SPIDER-MAN
          </h2>
          <p className="text-cinematic -mt-2 text-3xl text-accent sm:text-4xl md:text-6xl">
            BRAND NEW DAY
          </p>
          <p className="label-mono mt-6 text-xs text-muted md:text-sm">THE CITY IS WAITING.</p>
        </motion.div>

        {/* Scroll cue */}
        <motion.div
          style={reduce ? {} : { opacity: coldTitleOpacity }}
          className="absolute bottom-10 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2"
        >
          <span className="label-mono text-[10px] text-muted md:text-xs">SCROLL TO ENTER</span>
          <motion.span
            animate={reduce ? {} : { y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 1.8 }}
          >
            <ChevronDown size={18} className="text-accent" />
          </motion.span>
        </motion.div>
      </div>
    </section>
  )
}
