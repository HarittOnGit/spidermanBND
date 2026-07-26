import { useRef } from "react"
import { motion, useScroll, useTransform, useMotionTemplate, useReducedMotion } from "framer-motion"
import swing from "../assets/city/swing-blur.png"

export default function SwingSequence() {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  })

  // "READY?" intro
  const readyOpacity = useTransform(scrollYProgress, [0, 0.06, 0.14], [1, 1, 0])

  // Countdown steps
  const three = useTransform(scrollYProgress, [0.14, 0.16, 0.22], [0, 1, 0])
  const two = useTransform(scrollYProgress, [0.22, 0.24, 0.3], [0, 1, 0])
  const one = useTransform(scrollYProgress, [0.3, 0.32, 0.38], [0, 1, 0])

  // THWIP flash
  const thwipOpacity = useTransform(scrollYProgress, [0.38, 0.42, 0.48], [0, 1, 0])

  // Swing scene: appears, blur reduces, scales, drifts — scroll drives the speed.
  const swingOpacity = useTransform(scrollYProgress, [0.42, 0.5, 0.94, 1], [0, 1, 1, 0.4])
  const swingScale = useTransform(scrollYProgress, [0.42, 1], [1.5, 1.05])
  const swingX = useTransform(scrollYProgress, [0.42, 1], [40, -40])
  const blurAmount = useTransform(scrollYProgress, [0.42, 0.6, 0.85, 1], [24, 6, 4, 0])
  const swingFilter = useMotionTemplate`blur(${blurAmount}px)`

  // Red light streaks sweep faster with scroll.
  const streakX = useTransform(scrollYProgress, [0.42, 1], ["0%", "-60%"])
  const landOpacity = useTransform(scrollYProgress, [0.9, 0.98], [0, 1])

  return (
    <section id="swing" ref={ref} className="relative h-[350vh] bg-black">
      <div className="sticky top-0 flex h-screen items-center justify-center overflow-hidden">
        {/* Swing scene */}
        <motion.div
          style={reduce ? { opacity: 1 } : { opacity: swingOpacity, scale: swingScale, x: swingX, filter: swingFilter }}
          className="absolute inset-0"
        >
          <img
            src={swing || "/placeholder.svg"}
            alt="Swinging through New York City at speed"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-ink/30" />
        </motion.div>

        {/* Red light streaks */}
        {!reduce && (
          <motion.div style={{ x: streakX, opacity: swingOpacity }} className="absolute inset-0 z-10">
            {[18, 42, 63, 81].map((top, i) => (
              <div
                key={i}
                className="absolute h-px w-[160%] bg-gradient-to-r from-transparent via-accent to-transparent"
                style={{ top: `${top}%`, opacity: 0.5 }}
              />
            ))}
          </motion.div>
        )}

        {/* READY */}
        <motion.p
          style={reduce ? { opacity: 0 } : { opacity: readyOpacity }}
          className="text-cinematic absolute z-20 text-6xl text-foreground sm:text-7xl md:text-9xl"
        >
          READY?
        </motion.p>

        {/* Countdown */}
        {!reduce &&
          [
            { v: "3", o: three },
            { v: "2", o: two },
            { v: "1", o: one },
          ].map((c) => (
            <motion.span
              key={c.v}
              style={{ opacity: c.o }}
              className="text-cinematic absolute z-20 text-[10rem] text-accent md:text-[16rem]"
            >
              {c.v}
            </motion.span>
          ))}

        {/* THWIP */}
        <motion.p
          style={reduce ? { opacity: 0 } : { opacity: thwipOpacity }}
          className="text-cinematic absolute z-30 text-6xl tracking-cinematic text-foreground sm:text-8xl md:text-[10rem]"
        >
          THWIP
        </motion.p>

        {/* Landing cue */}
        <motion.p
          style={reduce ? { opacity: 0 } : { opacity: landOpacity }}
          className="label-mono absolute bottom-16 z-20 text-xs text-foreground"
        >
          LANDING...
        </motion.p>

        {/* Section label */}
        <p className="label-mono absolute left-6 top-24 z-20 text-[10px] text-muted md:left-10">
          SECTION 06 / THE BIG SWING
        </p>
      </div>
    </section>
  )
}
