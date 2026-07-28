import { useCallback, useEffect, useRef, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Camera, RotateCcw } from "lucide-react"
import { FaceDetector, FilesetResolver } from "@mediapipe/tasks-vision"

import maskOverlay from "../assets/spider-man/mask-overlay.png"

export default function BehindTheMask() {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const detectorRef = useRef(null)

  const rafRef = useRef(null)
  const timeoutRef = useRef(null)

  const lastVideoTimeRef = useRef(-1)
  const detectionRunningRef = useRef(false)

  const [phase, setPhase] = useState("idle")
  const [face, setFace] = useState(null)
  const [cameraError, setCameraError] = useState(null)

  const [isInitializing, setIsInitializing] =
    useState(false)

  /*
   * --------------------------------------------------
   * INITIALIZE MEDIAPIPE FACE DETECTOR
   * --------------------------------------------------
   */

  const initializeFaceDetector =
    useCallback(async () => {
      if (detectorRef.current) {
        return detectorRef.current
      }

      try {
        console.log(
          "Initializing MediaPipe Face Detector...",
        )

        const vision =
          await FilesetResolver.forVisionTasks(
            "/mediapipe/wasm",
          )

        const detector =
          await FaceDetector.createFromOptions(
            vision,
            {
              baseOptions: {
                modelAssetPath:
                  "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite",

                // CPU is more reliable in production
                // when WebGL/GPU initialization fails.
                delegate: "CPU",
              },

              runningMode: "VIDEO",

              // Slightly lower confidence makes
              // detection easier in different lighting.
              minDetectionConfidence: 0.4,

              minSuppressionThreshold: 0.3,

              numFaces: 1,
            },
          )

        detectorRef.current = detector

        console.log(
          "MediaPipe Face Detector initialized successfully.",
        )

        return detector
      } catch (error) {
        console.error(
          "MediaPipe Face Detector failed to initialize:",
          error,
        )

        return null
      }
    }, [])

  /*
   * --------------------------------------------------
   * FACE TRACKING
   * --------------------------------------------------
   */

  const runFaceTracking =
    useCallback(async () => {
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

        const video = videoRef.current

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

        /*
         * Only process a frame when
         * the video has actually advanced.
         */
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
              results?.detections?.length > 0
            ) {
              const box =
                results.detections[0]
                  .boundingBox

              if (box) {
                const nextFace = {
                  x: box.originX,
                  y: box.originY,
                  w: box.width,
                  h: box.height,
                }

                /*
                 * Smooth the movement so the mask
                 * doesn't jump around.
                 */
                setFace((previous) => {
                  if (!previous) {
                    return nextFace
                  }

                  const smoothing = 0.35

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
                })
              }
            }
          } catch (error) {
            console.warn(
              "Face detection frame failed:",
              error,
            )
          }
        }

        /*
         * CPU MediaPipe is slower than GPU.
         *
         * Wait 50ms before processing another
         * frame so the detection queue doesn't
         * grow uncontrollably.
         */
        timeoutRef.current =
          setTimeout(() => {
            rafRef.current =
              requestAnimationFrame(
                detectFrame,
              )
          }, 50)
      }

      rafRef.current =
        requestAnimationFrame(
          detectFrame,
        )
    }, [initializeFaceDetector])

  /*
   * --------------------------------------------------
   * START CAMERA
   * --------------------------------------------------
   */

  const startCamera = useCallback(
    async () => {
      try {
        setCameraError(null)
        setIsInitializing(true)

        if (
          !navigator.mediaDevices ||
          !navigator.mediaDevices
            .getUserMedia
        ) {
          throw new Error(
            "Camera access is not supported by this browser.",
          )
        }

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

        streamRef.current = stream

        const video = videoRef.current

        if (!video) {
          throw new Error(
            "Video element not available.",
          )
        }

        video.srcObject = stream

        video.muted = true
        video.playsInline = true
        video.autoplay = true

        await video.play()

        setIsInitializing(false)

        console.log(
          "Camera started successfully.",
        )

        /*
         * Start MediaPipe tracking
         * after the camera is running.
         */
        runFaceTracking()
      } catch (error) {
        console.error(
          "Camera initialization failed:",
          error,
        )

        setIsInitializing(false)

        setCameraError(
          error?.message ||
            "Unable to access the camera.",
        )
      }
    },
    [runFaceTracking],
  )

  /*
   * --------------------------------------------------
   * STOP CAMERA
   * --------------------------------------------------
   */

  const stopCamera = useCallback(() => {
    detectionRunningRef.current = false

    if (rafRef.current) {
      cancelAnimationFrame(
        rafRef.current,
      )

      rafRef.current = null
    }

    if (timeoutRef.current) {
      clearTimeout(
        timeoutRef.current,
      )

      timeoutRef.current = null
    }

    if (streamRef.current) {
      streamRef.current
        .getTracks()
        .forEach((track) => {
          track.stop()
        })

      streamRef.current = null
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null
    }

    setFace(null)
  }, [])

  /*
   * --------------------------------------------------
   * REVEAL BUTTON
   * --------------------------------------------------
   */

  const handleReveal = async () => {
    setPhase("scanning")

    await startCamera()

    /*
     * Give MediaPipe some time to detect
     * the face before revealing the mask.
     */
    setTimeout(() => {
      setPhase("masked")
    }, 2500)
  }

  /*
   * --------------------------------------------------
   * EXPERIENCE AGAIN
   * --------------------------------------------------
   */

  const resetExperience = () => {
    stopCamera()

    setPhase("idle")
    setCameraError(null)
    setIsInitializing(false)
  }

  /*
   * --------------------------------------------------
   * CLEANUP
   * --------------------------------------------------
   */

  useEffect(() => {
    return () => {
      detectionRunningRef.current = false

      if (rafRef.current) {
        cancelAnimationFrame(
          rafRef.current,
        )
      }

      if (timeoutRef.current) {
        clearTimeout(
          timeoutRef.current,
        )
      }

      if (streamRef.current) {
        streamRef.current
          .getTracks()
          .forEach((track) => {
            track.stop()
          })
      }

      if (detectorRef.current) {
        detectorRef.current.close?.()
      }
    }
  }, [])

  /*
   * --------------------------------------------------
   * MASK POSITIONING
   * --------------------------------------------------
   */

  let maskStyle = {
    display: "none",
  }

  if (
    face &&
    videoRef.current
  ) {
    const video =
      videoRef.current

    const videoWidth =
      video.videoWidth

    const videoHeight =
      video.videoHeight

    if (
      videoWidth > 0 &&
      videoHeight > 0
    ) {
      /*
       * MediaPipe detects the original
       * non-mirrored camera coordinates.
       *
       * Our camera preview is mirrored,
       * so mirror the X coordinate.
       */
      const mirroredX =
        videoWidth -
        (face.x + face.w)

      /*
       * Center of detected face.
       */
      const faceCenterX =
        mirroredX +
        face.w / 2

      const faceCenterY =
        face.y +
        face.h / 2

      /*
       * Make the full mask larger.
       *
       * Increase width for a larger mask.
       * Increase height to cover hair/head.
       */
      const maskWidth =
        face.w * 2.2

      const maskHeight =
        face.h * 1.8

      /*
       * Center full mask around face.
       */
      const maskX =
        faceCenterX -
        maskWidth / 2

      const maskY =
        faceCenterY -
        maskHeight / 2

      maskStyle = {
        left: `${(maskX / videoWidth) * 100}%`,

        top: `${(maskY / videoHeight) * 100}%`,

        width: `${(maskWidth / videoWidth) * 100}%`,

        height: `${(maskHeight / videoHeight) * 100}%`,

        /*
         * Show only the RIGHT half
         * of the full Spider-Man mask.
         *
         * If you want the LEFT half,
         * change this to:
         *
         * inset(0 50% 0 0)
         */
        clipPath:
          "inset(0 0 0 50%)",
      }
    }
  }

  /*
   * --------------------------------------------------
   * RENDER
   * --------------------------------------------------
   */

  return (
    <section
      id="behind-the-mask"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black"
    >
      {/* CAMERA */}

      <div className="absolute inset-0">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="h-full w-full object-cover"
          style={{
            transform:
              "scaleX(-1)",
          }}
        />

        {/* Dark overlay */}

        <div className="absolute inset-0 bg-black/30" />
      </div>

      {/* CONTENT */}

      <div className="relative z-20 flex w-full flex-col items-center justify-center px-6 text-center">
        <AnimatePresence mode="wait">
          {/* IDLE */}

          {phase === "idle" && (
            <motion.div
              key="idle"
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
                y: -20,
              }}
              className="flex flex-col items-center"
            >
              <p className="mb-6 text-sm tracking-[0.4em] text-white/60">
                REVEAL
              </p>

              <h2 className="mb-8 text-5xl font-bold tracking-tight text-white md:text-7xl">
                WHO'S UNDER
                <br />
                THE MASK?
              </h2>

              <button
                onClick={handleReveal}
                disabled={isInitializing}
                className="flex items-center gap-3 border border-white/30 bg-white px-8 py-4 text-xs font-bold tracking-[0.2em] text-black transition hover:bg-transparent hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Camera size={16} />

                {isInitializing
                  ? "INITIALIZING..."
                  : "REVEAL"}
              </button>
            </motion.div>
          )}

          {/* SCANNING */}

          {phase === "scanning" && (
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
              className="flex flex-col items-center"
            >
              <p className="text-xs tracking-[0.4em] text-white/70">
                SCANNING
              </p>

              <div className="mt-6 h-px w-48 overflow-hidden bg-white/20">
                <motion.div
                  className="h-full bg-white"
                  initial={{
                    width: "0%",
                  }}
                  animate={{
                    width: "100%",
                  }}
                  transition={{
                    duration: 2.5,
                    ease: "linear",
                  }}
                />
              </div>
            </motion.div>
          )}

          {/* MASKED */}

          {(phase === "masked" ||
            phase === "creed") && (
            <motion.div
              key="masked"
              initial={{
                opacity: 0,
              }}
              animate={{
                opacity: 1,
              }}
              className="absolute inset-x-0 bottom-12"
            >
              <p className="text-xs tracking-[0.4em] text-white/60">
                THE CITY IS YOURS.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* SPIDER-MAN MASK */}

      {(phase === "masked" ||
        phase === "creed") &&
        face && (
          <motion.div
            initial={{
              opacity: 0,
            }}
            animate={{
              opacity: 1,
            }}
            transition={{
              duration: 0.8,
              ease: [
                0.22,
                1,
                0.36,
                1,
              ],
            }}
            className="pointer-events-none absolute z-10 overflow-hidden"
            style={maskStyle}
          >
            <img
              src={maskOverlay}
              alt=""
              className="absolute inset-0 h-full w-full object-fill"
            />
          </motion.div>
        )}

      {/* CAMERA ERROR */}

      {cameraError && (
        <div className="absolute bottom-8 left-1/2 z-50 w-[90%] max-w-md -translate-x-1/2 border border-red-500/30 bg-black/80 p-4 text-center text-xs text-red-300 backdrop-blur-md">
          {cameraError}
        </div>
      )}

      {/* RESET */}

      {(phase === "masked" ||
        phase === "creed") && (
        <button
          onClick={resetExperience}
          className="absolute bottom-8 right-8 z-50 flex items-center gap-2 border border-white/20 bg-black/40 px-4 py-3 text-xs tracking-widest text-white backdrop-blur-md transition hover:border-white"
        >
          <RotateCcw size={14} />

          EXPERIENCE AGAIN
        </button>
      )}
    </section>
  )
}