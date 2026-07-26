import { useState, useRef, useEffect, useCallback } from "react"
import { motion, AnimatePresence, useReducedMotion } from "framer-motion"
import maskOverlay from "../assets/spider-man/mask-overlay.png"

// Phases of the cinematic identity scanner:
// intro -> scanning -> masked -> creed -> done   (camera path)
// intro -> fallback                              (no-camera path)
const SCAN_LINES = ["INITIALIZING OPTICS...", "SCANNING...", "IDENTITY DETECTED", "IDENTITY: UNKNOWN"]

export default function BehindTheMask() {
  const [phase, setPhase] = useState("intro")
  const [scanIndex, setScanIndex] = useState(0)
  const [creedStep, setCreedStep] = useState(0) // 0 = first line, 1 = "YOU DO."
  const [thwip, setThwip] = useState(false)
  const [face, setFace] = useState(null) // {x,y,w,h} in video-natural coords, or null -> centered

  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const rafRef = useRef(0)
  const detectorRef = useRef(null)
  const reduce = useReducedMotion()

  // --- Camera lifecycle -------------------------------------------------
  const stopCamera = useCallback(() => {
    cancelAnimationFrame(rafRef.current)
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
  }, [])

  // Always release the camera when the component unmounts.
  useEffect(() => stopCamera, [stopCamera])

  // Release the camera if the user scrolls this section out of view.
  useEffect(() => {
    const section = document.getElementById("mask")
    if (!section) return
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting && streamRef.current) {
          stopCamera()
          setPhase("intro")
          setFace(null)
        }
      },
      { threshold: 0.05 },
    )
    obs.observe(section)
    return () => obs.disconnect()
  }, [stopCamera])

  // Basic face tracking loop using the native FaceDetector API when available.
  const runFaceTracking = useCallback(() => {
    if (typeof window === "undefined" || !("FaceDetector" in window)) return
    try {
      detectorRef.current = new window.FaceDetector({ fastMode: true, maxDetectedFaces: 1 })
    } catch {
      return
    }
    let busy = false
    const loop = async () => {
      const video = videoRef.current
      if (video && detectorRef.current && !busy && video.readyState >= 2) {
        busy = true
        try {
          const faces = await detectorRef.current.detect(video)
          if (faces && faces[0]) {
            const b = faces[0].boundingBox
            // Smooth toward the new detection to avoid jitter.
            setFace((prev) => {
              const next = { x: b.x, y: b.y, w: b.width, h: b.height }
              if (!prev) return next
              const s = 0.35
              return {
                x: prev.x + (next.x - prev.x) * s,
                y: prev.y + (next.y - prev.y) * s,
                w: prev.w + (next.w - prev.w) * s,
                h: prev.h + (next.h - prev.h) * s,
              }
            })
          }
        } catch {
          /* detection can fail per-frame; ignore */
        }
        busy = false
      }
      rafRef.current = requestAnimationFrame(loop)
    }
    rafRef.current = requestAnimationFrame(loop)
  }, [])

  const activateCamera = useCallback(async () => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setPhase("fallback")
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      })
      streamRef.current = stream
      setPhase("scanning")
      // Attach after paint so the <video> exists.
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          videoRef.current.play().catch(() => {})
        }
        if (!reduce) runFaceTracking()
      })
    } catch {
      stopCamera()
      setPhase("fallback")
    }
  }, [reduce, runFaceTracking, stopCamera])

  // --- Scanning text sequence ------------------------------------------
  useEffect(() => {
    if (phase !== "scanning") return
    setScanIndex(0)
    const perLine = reduce ? 250 : 850
    const timers = SCAN_LINES.map((_, i) => window.setTimeout(() => setScanIndex(i), i * perLine))
    const done = window.setTimeout(() => setPhase("masked"), SCAN_LINES.length * perLine + 400)
    return () => {
      timers.forEach(clearTimeout)
      clearTimeout(done)
    }
  }, [phase, reduce])

  // --- Creed sequence: line 1 -> "YOU DO." ------------------------------
  useEffect(() => {
    if (phase !== "masked") return
    const t = window.setTimeout(() => setPhase("creed"), reduce ? 800 : 2600)
    return () => clearTimeout(t)
  }, [phase, reduce])

  useEffect(() => {
    if (phase !== "creed") return
    setCreedStep(0)
    const t = window.setTimeout(() => setCreedStep(1), reduce ? 900 : 2200)
    return () => clearTimeout(t)
  }, [phase, reduce])

  // --- Exit transition --------------------------------------------------
  const enterCity = useCallback(() => {
    setThwip(true)
    window.setTimeout(() => {
      stopCamera()
      const next = document.getElementById("swing")
      if (next) next.scrollIntoView({ behavior: reduce ? "auto" : "smooth" })
      window.setTimeout(() => setThwip(false), 400)
    }, 650)
  }, [reduce, stopCamera])

  const showVideo = phase === "scanning" || phase === "masked" || phase === "creed"

  // Mask positioning: use tracked face box if available, else centered defaults (percent of frame).
  const maskStyle = face
    ? {
        left: `${((face.x + face.w / 2) / (videoRef.current?.videoWidth || 1280)) * 100}%`,
        top: `${((face.y + face.h / 2) / (videoRef.current?.videoHeight || 720)) * 100}%`,
        width: `${(face.w / (videoRef.current?.videoWidth || 1280)) * 100 * 1.45}%`,
        transform: "translate(-50%, -50%) scaleX(-1)", // mirror to match mirrored video
      }
    : { left: "50%", top: "46%", width: "34%", transform: "translate(-50%, -50%)" }

  return (
    <section id="mask" className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink py-24">
      {/* Web particles */}
      {!reduce && (
        <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
          {[...Array(28)].map((_, i) => (
            <motion.span
              key={i}
              className="absolute h-px w-px rounded-full bg-foreground/40"
              style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 100}%` }}
              animate={{ opacity: [0.1, 0.6, 0.1], scale: [1, 2, 1] }}
              transition={{ duration: 3 + (i % 5), repeat: Infinity, delay: i * 0.2 }}
            />
          ))}
        </div>
      )}

      {/* THWIP transition overlay */}
      <AnimatePresence>
        {thwip && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="pointer-events-none fixed inset-0 z-[70] flex items-center justify-center bg-ink"
          >
            <svg className="h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              {[...Array(16)].map((_, i) => {
                const a = (i / 16) * Math.PI * 2
                return (
                  <motion.line
                    key={i}
                    x1="50"
                    y1="50"
                    x2={50 + Math.cos(a) * 75}
                    y2={50 + Math.sin(a) * 75}
                    stroke="#E50914"
                    strokeWidth="0.2"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                  />
                )
              })}
            </svg>
            <span className="label-mono absolute text-2xl text-accent md:text-4xl">THWIP</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="absolute inset-0 vignette z-10" aria-hidden="true" />

      {/* ---------------- Video stage ---------------- */}
      {showVideo && (
        <div className="absolute inset-0 z-0 flex items-center justify-center">
          <div className="relative h-full w-full max-w-5xl overflow-hidden">
            <video
              ref={videoRef}
              playsInline
              muted
              className="h-full w-full object-cover"
              style={{ transform: "scaleX(-1)" }}
            />
            <div className="absolute inset-0 bg-ink/45" />

            {/* Scan line sweep */}
            {phase === "scanning" && !reduce && (
              <motion.div
                className="pointer-events-none absolute inset-x-0 h-24"
                style={{
                  background: "linear-gradient(to bottom, transparent, rgba(229,9,20,0.35), transparent)",
                }}
                initial={{ top: "-10%" }}
                animate={{ top: "110%" }}
                transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
              />
            )}

            {/* Reticle */}
            {phase === "scanning" && (
              <div className="pointer-events-none absolute left-1/2 top-1/2 h-56 w-44 -translate-x-1/2 -translate-y-1/2 border border-accent/60">
                <span className="absolute -left-px -top-px h-4 w-4 border-l-2 border-t-2 border-accent" />
                <span className="absolute -right-px -top-px h-4 w-4 border-r-2 border-t-2 border-accent" />
                <span className="absolute -bottom-px -left-px h-4 w-4 border-b-2 border-l-2 border-accent" />
                <span className="absolute -bottom-px -right-px h-4 w-4 border-b-2 border-r-2 border-accent" />
              </div>
            )}

            {/* Half Spider-Man mask overlay */}
            {(phase === "masked" || phase === "creed") && (
              <motion.img
                src={maskOverlay}
                alt="Spider-Man mask overlay covering half of your face"
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: reduce ? 0.2 : 0.9, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute"
                style={{ ...maskStyle, clipPath: "inset(0 0 0 50%)" }}
              />
            )}

            {/* Web lines radiating from the face on reveal */}
            {(phase === "masked" || phase === "creed") && !reduce && (
              <svg
                className="pointer-events-none absolute inset-0 h-full w-full"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                {[...Array(14)].map((_, i) => {
                  const angle = (i / 14) * Math.PI * 2
                  return (
                    <motion.line
                      key={i}
                      x1="55"
                      y1="46"
                      x2={55 + Math.cos(angle) * 60}
                      y2={46 + Math.sin(angle) * 60}
                      stroke="#E50914"
                      strokeWidth="0.12"
                      initial={{ pathLength: 0, opacity: 0.7 }}
                      animate={{ pathLength: 1, opacity: 0 }}
                      transition={{ duration: 1.4, ease: "easeOut" }}
                    />
                  )
                })}
              </svg>
            )}
          </div>
        </div>
      )}

      {/* ---------------- Foreground copy ---------------- */}
      <div className="relative z-20 mx-auto w-full max-w-4xl px-6 text-center">
        <AnimatePresence mode="wait">
          {/* INTRO */}
          {phase === "intro" && (
            <motion.div key="intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <p className="label-mono mb-4 text-xs text-accent">SECTION 05 / IDENTITY</p>
              <h2 className="text-cinematic text-5xl text-foreground sm:text-6xl md:text-8xl">
                WHO&apos;S BEHIND THE MASK?
              </h2>
              <p className="label-mono mt-6 text-sm text-muted">LET&apos;S FIND OUT.</p>
              <motion.button
                onClick={activateCamera}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.97 }}
                className="label-mono mt-12 border border-accent bg-accent/10 px-10 py-4 text-sm text-foreground transition-colors hover:bg-accent hover:text-ink"
              >
                ACTIVATE CAMERA
              </motion.button>
              <p className="label-mono mx-auto mt-6 max-w-sm text-[10px] leading-relaxed text-muted/70">
                YOUR CAMERA STAYS ON YOUR DEVICE. NOTHING IS RECORDED OR UPLOADED.
              </p>
            </motion.div>
          )}

          {/* SCANNING */}
          {phase === "scanning" && (
            <motion.div key="scanning" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <motion.p
                key={scanIndex}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="label-mono text-lg text-accent md:text-2xl"
              >
                {SCAN_LINES[scanIndex]}
              </motion.p>
              <div className="mx-auto mt-6 h-px w-40 overflow-hidden bg-white/10">
                <motion.div
                  className="h-full bg-accent"
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: reduce ? 0.8 : 3.4, ease: "linear" }}
                />
              </div>
            </motion.div>
          )}

          {/* MASKED headline */}
          {phase === "masked" && (
            <motion.div
              key="masked"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-[55vh]"
            >
              <p className="label-mono text-xs text-accent md:text-sm">HALF HUMAN. HALF SPIDER-MAN.</p>
            </motion.div>
          )}

          {/* CREED */}
          {phase === "creed" && (
            <motion.div key="creed" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <AnimatePresence mode="wait">
                {creedStep === 0 ? (
                  <motion.h2
                    key="line1"
                    initial={{ opacity: 0, filter: "blur(14px)" }}
                    animate={{ opacity: 1, filter: "blur(0px)" }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: reduce ? 0.2 : 1 }}
                    className="text-cinematic text-balance text-4xl text-foreground sm:text-5xl md:text-7xl"
                  >
                    THE MASK ISN&apos;T WHAT MAKES THE HERO.
                  </motion.h2>
                ) : (
                  <motion.div key="line2" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <motion.h2
                      initial={{ opacity: 0, scale: 0.7 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: reduce ? 0.2 : 0.9, ease: [0.22, 1, 0.36, 1] }}
                      className="text-cinematic text-7xl text-accent sm:text-8xl md:text-[10rem]"
                    >
                      YOU DO.
                    </motion.h2>
                    <motion.button
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: reduce ? 0.1 : 0.6 }}
                      onClick={enterCity}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.97 }}
                      className="label-mono mt-10 border border-accent bg-accent px-10 py-4 text-sm text-ink transition-colors hover:bg-accent/80"
                    >
                      ENTER THE CITY
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {/* FALLBACK (no camera) */}
          {phase === "fallback" && (
            <motion.div key="fallback" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <p className="label-mono mb-4 text-xs text-accent">CAMERA UNAVAILABLE</p>
              <h2 className="text-cinematic text-5xl text-foreground sm:text-6xl md:text-8xl">
                THE MASK STILL FITS.
              </h2>
              <p className="mx-auto mt-6 max-w-md text-pretty leading-relaxed text-muted">
                No camera, no problem. The hero was never the mask anyway.
              </p>
              <motion.button
                onClick={enterCity}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.97 }}
                className="label-mono mt-10 border border-accent bg-accent/10 px-10 py-4 text-sm text-foreground transition-colors hover:bg-accent hover:text-ink"
              >
                CONTINUE WITHOUT CAMERA
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
