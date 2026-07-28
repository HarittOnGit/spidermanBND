import { useState, useRef, useEffect, useCallback } from "react"
import { motion, AnimatePresence, useReducedMotion } from "framer-motion"
import { FaceDetector, FilesetResolver } from "@mediapipe/tasks-vision"
import maskOverlay from "../assets/spider-man/mask-overlay.png"

const SCAN_LINES = [
  "INITIALIZING OPTICS...",
  "SCANNING...",
  "IDENTITY DETECTED",
  "IDENTITY: UNKNOWN",
]

export default function BehindTheMask() {
  const [phase, setPhase] = useState("intro")
  const [scanIndex, setScanIndex] = useState(0)
  const [creedStep, setCreedStep] = useState(0)
  const [thwip, setThwip] = useState(false)
  const [face, setFace] = useState(null)

  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const rafRef = useRef(null)

  const detectorRef = useRef(null)
  const lastVideoTimeRef = useRef(-1)
  const detectionRunningRef = useRef(false)

  const reduce = useReducedMotion()

  // ------------------------------------------------------------
  // STOP CAMERA
  // ------------------------------------------------------------

  const stopCamera = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }

    detectionRunningRef.current = false
    lastVideoTimeRef.current = -1

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        track.stop()
      })

      streamRef.current = null
    }

    if (videoRef.current) {
      videoRef.current.pause()
      videoRef.current.srcObject = null
    }
  }, [])

  // ------------------------------------------------------------
  // CLEANUP
  // ------------------------------------------------------------

  useEffect(() => {
    return () => {
      stopCamera()
    }
  }, [stopCamera])

  // ------------------------------------------------------------
  // STOP CAMERA WHEN SECTION LEAVES VIEW
  // ------------------------------------------------------------

  useEffect(() => {
    const section = document.getElementById("mask")

    if (!section) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting && streamRef.current) {
          stopCamera()
          setPhase("intro")
          setFace(null)
        }
      },
      {
        threshold: 0.05,
      },
    )

    observer.observe(section)

    return () => observer.disconnect()
  }, [stopCamera])

  // ------------------------------------------------------------
  // INITIALIZE MEDIAPIPE
  // ------------------------------------------------------------

  const initializeFaceDetector = useCallback(async () => {
    if (detectorRef.current) {
      return detectorRef.current
    }

    try {
      const vision = await FilesetResolver.forVisionTasks(
        "/mediapipe/wasm",
      )

      const detector = await FaceDetector.createFromOptions(
        vision,
        {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite",

            delegate: "GPU",
          },

          runningMode: "VIDEO",

          minDetectionConfidence: 0.5,

          minSuppressionThreshold: 0.3,

          numFaces: 1,
        },
      )

      detectorRef.current = detector

      return detector
    } catch (error) {
      console.error(
        "MediaPipe Face Detector failed to initialize:",
        error,
      )

      return null
    }
  }, [])

  // ------------------------------------------------------------
  // FACE TRACKING
  // ------------------------------------------------------------

  const runFaceTracking = useCallback(async () => {
    const detector =
      await initializeFaceDetector()

    if (!detector) {
      console.warn(
        "Face tracking unavailable.",
      )

      return
    }

    detectionRunningRef.current = true

    const detectFrame = () => {
      if (
        !detectionRunningRef.current
      ) {
        return
      }

      const video =
        videoRef.current

      if (
        !video ||
        video.readyState < 2 ||
        video.videoWidth === 0 ||
        video.videoHeight === 0
      ) {
        rafRef.current =
          requestAnimationFrame(
            detectFrame,
          )

        return
      }

      if (
        video.currentTime !==
        lastVideoTimeRef.current
      ) {
        lastVideoTimeRef.current =
          video.currentTime

        try {
          const results =
            detector.detectForVideo(
              video,
              performance.now(),
            )

          if (
            results?.detections
              ?.length > 0
          ) {
            const box =
              results
                .detections[0]
                .boundingBox

            if (box) {
              const nextFace = {
                x: box.originX,
                y: box.originY,
                w: box.width,
                h: box.height,
              }

              setFace(
                (previous) => {
                  if (!previous) {
                    return nextFace
                  }

                  const smoothing =
                    0.35

                  return {
                    x:
                      previous.x +
                      (nextFace.x -
                        previous.x) *
                        smoothing,

                    y:
                      previous.y +
                      (nextFace.y -
                        previous.y) *
                        smoothing,

                    w:
                      previous.w +
                      (nextFace.w -
                        previous.w) *
                        smoothing,

                    h:
                      previous.h +
                      (nextFace.h -
                        previous.h) *
                        smoothing,
                  }
                },
              )
            }
          }
        } catch (error) {
          // Ignore individual detection errors.
        }
      }

      rafRef.current =
        requestAnimationFrame(
          detectFrame,
        )
    }

    rafRef.current =
      requestAnimationFrame(
        detectFrame,
      )
  }, [initializeFaceDetector])

  // ------------------------------------------------------------
  // ACTIVATE CAMERA
  // ------------------------------------------------------------

  const activateCamera =
    useCallback(async () => {
      if (
        typeof navigator ===
          "undefined" ||
        !navigator
          .mediaDevices
          ?.getUserMedia
      ) {
        setPhase("fallback")
        return
      }

      try {
        const stream =
          await navigator.mediaDevices.getUserMedia(
            {
              video: {
                facingMode: "user",

                width: {
                  ideal: 1280,
                },

                height: {
                  ideal: 720,
                },
              },

              audio: false,
            },
          )

        streamRef.current =
          stream

        setPhase("scanning")

        requestAnimationFrame(
          () => {
            const video =
              videoRef.current

            if (!video) {
              return
            }

            video.srcObject =
              stream

            video.onloadedmetadata =
              async () => {
                try {
                  await video.play()

                  runFaceTracking()
                } catch (error) {
                  console.error(
                    "Could not start webcam:",
                    error,
                  )
                }
              }
          },
        )
      } catch (error) {
        console.error(
          "Camera access failed:",
          error,
        )

        stopCamera()

        setPhase("fallback")
      }
    }, [
      runFaceTracking,
      stopCamera,
    ])

  // ------------------------------------------------------------
  // SCANNING SEQUENCE
  // ------------------------------------------------------------

  useEffect(() => {
    if (phase !== "scanning") {
      return
    }

    setScanIndex(0)

    const perLine = reduce
      ? 250
      : 850

    const timers =
      SCAN_LINES.map(
        (_, index) =>
          window.setTimeout(
            () =>
              setScanIndex(
                index,
              ),
            index * perLine,
          ),
      )

    const done =
      window.setTimeout(
        () =>
          setPhase(
            "masked",
          ),
        SCAN_LINES.length *
          perLine +
          400,
      )

    return () => {
      timers.forEach(
        clearTimeout,
      )

      clearTimeout(done)
    }
  }, [phase, reduce])

  // ------------------------------------------------------------
  // MASKED -> CREED
  // ------------------------------------------------------------

  useEffect(() => {
    if (phase !== "masked") {
      return
    }

    const timer =
      window.setTimeout(
        () =>
          setPhase("creed"),
        reduce
          ? 800
          : 2600,
      )

    return () =>
      clearTimeout(timer)
  }, [phase, reduce])

  // ------------------------------------------------------------
  // CREED
  // ------------------------------------------------------------

  useEffect(() => {
    if (phase !== "creed") {
      return
    }

    setCreedStep(0)

    const timer =
      window.setTimeout(
        () =>
          setCreedStep(1),
        reduce
          ? 900
          : 2200,
      )

    return () =>
      clearTimeout(timer)
  }, [phase, reduce])

  // ------------------------------------------------------------
  // ENTER CITY
  // ------------------------------------------------------------

  const enterCity =
    useCallback(() => {
      setThwip(true)

      window.setTimeout(
        () => {
          stopCamera()

          const next =
            document.getElementById(
              "swing",
            )

          if (next) {
            next.scrollIntoView(
              {
                behavior:
                  reduce
                    ? "auto"
                    : "smooth",
              },
            )
          }

          window.setTimeout(
            () =>
              setThwip(false),
            400,
          )
        },
        650,
      )
    }, [
      reduce,
      stopCamera,
    ])

  const showVideo =
    phase === "scanning" ||
    phase === "masked" ||
    phase === "creed"

  // ------------------------------------------------------------
  // FACE POSITION
  //
  // IMPORTANT:
  // The video and mask overlay use the same
  // absolute container.
  //
  // The video is mirrored visually.
  // MediaPipe sees the original video.
  //
  // Therefore we mirror the X coordinate
  // ONLY for the overlay.
  // ------------------------------------------------------------

let maskStyle = {
  display: "none",
}

if (face && videoRef.current) {
  const video = videoRef.current

  const videoWidth = video.videoWidth
  const videoHeight = video.videoHeight

  if (videoWidth > 0 && videoHeight > 0) {
    // Mirror MediaPipe X coordinate because
    // the webcam preview is mirrored.
    const mirroredX =
      videoWidth -
      (face.x + face.w)

    // Face center
    const faceCenterX =
      mirroredX + face.w / 2

    const faceCenterY =
      face.y + face.h / 2

    // Full mask is 2x the detected face width.
    // This means the center of the full mask
    // lines up with the center of the face.
    const maskWidth =
      face.w * 2.0

    const maskHeight =
      face.h * 1.6

    // Position the FULL mask so that its
    // center is on the face center.
    const maskX =
      faceCenterX - maskWidth / 2

    const maskY =
      faceCenterY - maskHeight / 2

    maskStyle = {
      left: `${(maskX / videoWidth) * 100}%`,
      top: `${(maskY / videoHeight) * 100}%`,

      width: `${(maskWidth / videoWidth) * 100}%`,
      height: `${(maskHeight / videoHeight) * 100}%`,
    }
  }
}
  return (
    <section
      id="mask"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink py-24"
    >
      {/* PARTICLES */}

      {!reduce && (
        <div
          className="pointer-events-none absolute inset-0 z-0"
          aria-hidden="true"
        >
          {[...Array(28)].map(
            (_, i) => (
              <motion.span
                key={i}
                className="absolute h-px w-px rounded-full bg-foreground/40"
                style={{
                  left: `${
                    (i * 37) % 100
                  }%`,

                  top: `${
                    (i * 53) % 100
                  }%`,
                }}
                animate={{
                  opacity: [
                    0.1,
                    0.6,
                    0.1,
                  ],

                  scale: [
                    1,
                    2,
                    1,
                  ],
                }}
                transition={{
                  duration:
                    3 +
                    (i % 5),

                  repeat:
                    Infinity,

                  delay:
                    i * 0.2,
                }}
              />
            ),
          )}
        </div>
      )}

      {/* THWIP */}

      <AnimatePresence>
        {thwip && (
          <motion.div
            initial={{
              opacity: 0,
            }}
            animate={{
              opacity: 1,
            }}
            exit={{
              opacity: 0,
            }}
            transition={{
              duration: 0.35,
            }}
            className="pointer-events-none fixed inset-0 z-[70] flex items-center justify-center bg-ink"
          >
            <svg
              className="h-full w-full"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {[...Array(16)].map(
                (_, i) => {
                  const angle =
                    (i / 16) *
                    Math.PI *
                    2

                  return (
                    <motion.line
                      key={i}
                      x1="50"
                      y1="50"
                      x2={
                        50 +
                        Math.cos(
                          angle,
                        ) *
                          75
                      }
                      y2={
                        50 +
                        Math.sin(
                          angle,
                        ) *
                          75
                      }
                      stroke="#E50914"
                      strokeWidth="0.2"
                      initial={{
                        pathLength: 0,
                      }}
                      animate={{
                        pathLength: 1,
                      }}
                      transition={{
                        duration: 0.4,
                        ease:
                          "easeOut",
                      }}
                    />
                  )
                },
              )}
            </svg>

            <span className="label-mono absolute text-2xl text-accent md:text-4xl">
              THWIP
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <div
        className="absolute inset-0 z-10 vignette"
        aria-hidden="true"
      />

      {/* ====================================================== */}
      {/* VIDEO STAGE                                           */}
      {/* ====================================================== */}

      {showVideo && (
        <div className="absolute inset-0 z-0 flex items-center justify-center">
          <div className="absolute inset-0 overflow-hidden">

            {/* CAMERA */}

            <video
              ref={videoRef}
              playsInline
              muted
              className="absolute inset-0 h-full w-full object-cover"
              style={{
                transform:
                  "scaleX(-1)",
              }}
            />

            {/* DARK OVERLAY */}

            <div className="pointer-events-none absolute inset-0 bg-ink/45" />

            {/* SCAN LINE */}

            {phase ===
              "scanning" &&
              !reduce && (
                <motion.div
                  className="pointer-events-none absolute inset-x-0 h-24"
                  style={{
                    background:
                      "linear-gradient(to bottom, transparent, rgba(229,9,20,0.35), transparent)",
                  }}
                  initial={{
                    top: "-10%",
                  }}
                  animate={{
                    top: "110%",
                  }}
                  transition={{
                    duration: 1.6,
                    repeat:
                      Infinity,
                    ease:
                      "linear",
                  }}
                />
              )}

            {/* RETICLE */}

            {phase ===
              "scanning" && (
                <div className="pointer-events-none absolute left-1/2 top-1/2 h-56 w-44 -translate-x-1/2 -translate-y-1/2 border border-accent/60">
                  <span className="absolute -left-px -top-px h-4 w-4 border-l-2 border-t-2 border-accent" />

                  <span className="absolute -right-px -top-px h-4 w-4 border-r-2 border-t-2 border-accent" />

                  <span className="absolute -bottom-px -left-px h-4 w-4 border-b-2 border-l-2 border-accent" />

                  <span className="absolute -bottom-px -right-px h-4 w-4 border-b-2 border-r-2 border-accent" />
                </div>
              )}

            {/* ================================================= */}
            {/* MASK                                             */}
            {/* ================================================= */}

          {(phase === "masked" || phase === "creed") && face && (
            <motion.div
              initial={{
                opacity: 0,
                scale: 0.8,
              }}
              animate={{
                opacity: 1,
                scale: 1,
              }}
              transition={{
                duration: reduce ? 0.2 : 0.8,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="pointer-events-none absolute z-10 overflow-hidden"
              style={{
                ...maskStyle,
              }}
            >
              <img
                src={maskOverlay}
                alt=""
                className="absolute inset-0 h-full w-full object-fill"
                style={{
                  // Show only half of the mask image
                  clipPath: "inset(0 50% 0 0)",
                }}
              />
            </motion.div>
          )}

            {/* WEB LINES */}

            {(phase ===
              "masked" ||
              phase ===
                "creed") &&
              !reduce && (
                <svg
                  className="pointer-events-none absolute inset-0 z-20 h-full w-full"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  {[...Array(14)].map(
                    (_, i) => {
                      const angle =
                        (i / 14) *
                        Math.PI *
                        2

                      return (
                        <motion.line
                          key={i}
                          x1="55"
                          y1="46"
                          x2={
                            55 +
                            Math.cos(
                              angle,
                            ) *
                              60
                          }
                          y2={
                            46 +
                            Math.sin(
                              angle,
                            ) *
                              60
                          }
                          stroke="#E50914"
                          strokeWidth="0.12"
                          initial={{
                            pathLength: 0,
                            opacity: 0.7,
                          }}
                          animate={{
                            pathLength: 1,
                            opacity: 0,
                          }}
                          transition={{
                            duration: 1.4,
                            ease:
                              "easeOut",
                          }}
                        />
                      )
                    },
                  )}
                </svg>
              )}
          </div>
        </div>
      )}

      {/* ====================================================== */}
      {/* FOREGROUND COPY                                       */}
      {/* ====================================================== */}

      <div className="relative z-30 mx-auto w-full max-w-4xl px-6 text-center">
        <AnimatePresence mode="wait">

          {/* INTRO */}

          {phase === "intro" && (
            <motion.div
              key="intro"
              initial={{
                opacity: 0,
              }}
              animate={{
                opacity: 1,
              }}
              exit={{
                opacity: 0,
              }}
            >
              <p className="label-mono mb-4 text-xs text-accent">
                SECTION 05 / IDENTITY
              </p>

              <h2 className="text-cinematic text-5xl text-foreground sm:text-6xl md:text-8xl">
                WHO&apos;S BEHIND THE MASK?
              </h2>

              <p className="label-mono mt-6 text-sm text-muted">
                LET&apos;S FIND OUT.
              </p>

              <motion.button
                onClick={
                  activateCamera
                }
                whileHover={{
                  scale: 1.05,
                }}
                whileTap={{
                  scale: 0.97,
                }}
                className="label-mono mt-12 border border-accent bg-accent/10 px-10 py-4 text-sm text-foreground transition-colors hover:bg-accent hover:text-ink"
              >
                REVEAL
              </motion.button>

              <p className="label-mono mx-auto mt-6 max-w-sm text-[10px] leading-relaxed text-muted/70">
                LOADING MAY TAKE A FEW MOMENTS
              </p>
            </motion.div>
          )}

          {/* SCANNING */}

          {phase ===
            "scanning" && (
            <motion.div
              key="scanning"
              initial={{
                opacity: 0,
              }}
              animate={{
                opacity: 1,
              }}
              exit={{
                opacity: 0,
              }}
            >
              <motion.p
                key={scanIndex}
                initial={{
                  opacity: 0,
                  y: 8,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                className="label-mono text-lg text-accent md:text-2xl"
              >
                {
                  SCAN_LINES[
                    scanIndex
                  ]
                }
              </motion.p>

              <div className="mx-auto mt-6 h-px w-40 overflow-hidden bg-white/10">
                <motion.div
                  className="h-full bg-accent"
                  initial={{
                    width: "0%",
                  }}
                  animate={{
                    width: "100%",
                  }}
                  transition={{
                    duration:
                      reduce
                        ? 0.8
                        : 3.4,
                    ease:
                      "linear",
                  }}
                />
              </div>
            </motion.div>
          )}

          {/* MASKED */}

          {phase ===
            "masked" && (
            <motion.div
              key="masked"
              initial={{
                opacity: 0,
                y: 20,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
              }}
              className="mt-[55vh]"
            >
              <p className="label-mono text-xs text-accent md:text-sm">
                HALF HUMAN. HALF SPIDER-MAN.
              </p>
            </motion.div>
          )}

          {/* CREED */}

          {phase ===
            "creed" && (
            <motion.div
              key="creed"
              initial={{
                opacity: 0,
              }}
              animate={{
                opacity: 1,
              }}
              exit={{
                opacity: 0,
              }}
            >
              <AnimatePresence mode="wait">
                {creedStep ===
                0 ? (
                  <motion.h2
                    key="line1"
                    initial={{
                      opacity: 0,
                      filter:
                        "blur(14px)",
                    }}
                    animate={{
                      opacity: 1,
                      filter:
                        "blur(0px)",
                    }}
                    exit={{
                      opacity: 0,
                    }}
                    transition={{
                      duration:
                        reduce
                          ? 0.2
                          : 1,
                    }}
                    className="text-cinematic text-balance text-4xl text-foreground sm:text-5xl md:text-7xl"
                  >
                    THE MASK ISN&apos;T WHAT MAKES THE HERO.
                  </motion.h2>
                ) : (
                  <motion.div
                    key="line2"
                    initial={{
                      opacity: 0,
                    }}
                    animate={{
                      opacity: 1,
                    }}
                  >
                    <motion.h2
                      initial={{
                        opacity: 0,
                        scale: 0.7,
                      }}
                      animate={{
                        opacity: 1,
                        scale: 1,
                      }}
                      transition={{
                        duration:
                          reduce
                            ? 0.2
                            : 0.9,
                        ease: [
                          0.22,
                          1,
                          0.36,
                          1,
                        ],
                      }}
                      className="text-cinematic text-7xl text-accent sm:text-8xl md:text-[10rem]"
                    >
                      YOU DO.
                    </motion.h2>

                    <motion.button
                      initial={{
                        opacity: 0,
                        y: 20,
                      }}
                      animate={{
                        opacity: 1,
                        y: 0,
                      }}
                      transition={{
                        delay:
                          reduce
                            ? 0.1
                            : 0.6,
                      }}
                      onClick={
                        enterCity
                      }
                      whileHover={{
                        scale: 1.05,
                      }}
                      whileTap={{
                        scale: 0.97,
                      }}
                      className="label-mono mt-10 border border-accent bg-accent px-10 py-4 text-sm text-ink transition-colors hover:bg-accent/80"
                    >
                      ENTER THE CITY
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {/* FALLBACK */}

          {phase ===
            "fallback" && (
            <motion.div
              key="fallback"
              initial={{
                opacity: 0,
              }}
              animate={{
                opacity: 1,
              }}
              exit={{
                opacity: 0,
              }}
            >
              <p className="label-mono mb-4 text-xs text-accent">
                CAMERA UNAVAILABLE
              </p>

              <h2 className="text-cinematic text-5xl text-foreground sm:text-6xl md:text-8xl">
                THE MASK STILL FITS.
              </h2>

              <p className="mx-auto mt-6 max-w-md text-pretty leading-relaxed text-muted">
                No camera, no problem. The hero was never the mask anyway.
              </p>

              <motion.button
                onClick={
                  enterCity
                }
                whileHover={{
                  scale: 1.05,
                }}
                whileTap={{
                  scale: 0.97,
                }}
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