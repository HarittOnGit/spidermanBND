import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, RotateCcw, X } from "lucide-react";
import sunrise from "../assets/spider-man/sunrise-rooftop.png";
import Particles from "./Particles.jsx";
import { fadeUp, inView } from "../lib/motion.js";

// IMPORTANT:
// Replace YOUR_VIDEO_ID with the actual YouTube video ID.
//
// Example:
// Normal YouTube URL:
// https://www.youtube.com/watch?v=ABC123XYZ
//
// Embed URL:
// https://www.youtube.com/embed/ABC123XYZ
//
const TRAILER_URL =
  "https://www.youtube.com/embed/62bIsvRcPv0?autoplay=1&rel=0";

export default function FinalReveal() {
  const [isTrailerOpen, setIsTrailerOpen] = useState(false);

  const scrollTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Close trailer when pressing Escape
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsTrailerOpen(false);
      }
    };

    if (isTrailerOpen) {
      document.addEventListener("keydown", handleKeyDown);

      // Prevent the background page from scrolling
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleKeyDown);

      // Restore page scrolling
      document.body.style.overflow = "";
    };
  }, [isTrailerOpen]);

  return (
    <>
      <section
        id="final"
        className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-ink py-24"
      >
        {/* Background */}
        <div className="absolute inset-0">
          <img
            src={sunrise || "/placeholder.svg"}
            alt="A hero silhouette standing on a rooftop at sunrise above New York City"
            className="h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-ink/30" />
        </div>

        {/* Atmospheric particles */}
        <Particles count={40} color="245, 200, 150" />

        {/* Main content */}
        <div className="relative z-10 mx-auto max-w-4xl px-6 text-center">
          {/* EVERY NIGHT ENDS */}
          <motion.p
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={inView}
            className="text-cinematic text-4xl text-foreground sm:text-5xl md:text-7xl"
          >
            EVERY NIGHT ENDS.
          </motion.p>

          {/* EVERY HERO GETS A NEW DAY */}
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

          {/* TITLE */}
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

            <p className="label-mono mt-6 text-xs text-muted md:text-sm">
              COMING SOON
            </p>
          </motion.div>

          {/* BUTTONS */}
          <motion.div
            variants={fadeUp}
            custom={3}
            initial="hidden"
            whileInView="show"
            viewport={inView}
            className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row"
          >
            {/* WATCH TRAILER */}
            <button
              onClick={() => setIsTrailerOpen(true)}
              className="label-mono flex items-center gap-2 border border-accent bg-accent px-8 py-4 text-xs text-ink transition-colors hover:bg-transparent hover:text-accent"
            >
              <Play size={14} />
              WATCH THE TRAILER
            </button>
            <a
            href="https://spideytracker.net/intl/in/"
            target="_blank"
            rel="noopener noreferrer"
            className="label-mono flex items-center justify-center gap-2 border border-white/20 px-8 py-4 text-xs text-foreground transition-colors hover:border-accent hover:text-accent"
          >
            SPIDEY TRACKER
          </a>

            {/* EXPERIENCE AGAIN */}
            <button
              onClick={scrollTop}
              className="label-mono flex items-center gap-2 border border-white/20 px-8 py-4 text-xs text-foreground transition-colors hover:border-foreground"
            >
              <RotateCcw size={14} />
              EXPERIENCE AGAIN
            </button>
          </motion.div>
        </div>

        {/* Footer text */}
        <div className="relative z-10 mt-16 w-full px-6 text-center">
          <p className="label-mono text-[10px] text-muted">
            A FAN-MADE CONCEPT EXPERIENCE
          </p>

          <p className="text-cinematic mt-4 text-2xl text-foreground md:text-3xl">
            THE CITY IS YOURS.
          </p>
        </div>
      </section>

      {/* ========================================================= */}
      {/* CINEMATIC TRAILER MODAL                                   */}
      {/* ========================================================= */}

      <AnimatePresence>
        {isTrailerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden bg-black"
            onClick={() => setIsTrailerOpen(false)}
          >
            {/* ================================================= */}
            {/* BACKGROUND ATMOSPHERE                              */}
            {/* ================================================= */}

            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              {/* Red cinematic glow */}
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 0.15, scale: 1 }}
                transition={{ duration: 1.2 }}
                className="absolute left-1/2 top-1/2 h-[700px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent blur-[150px]"
              />

              {/* Web-inspired circles */}
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1.5, opacity: 0.12 }}
                transition={{ duration: 1.2 }}
                className="absolute left-1/2 top-1/2 h-[900px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/20"
              />

              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1.2, opacity: 0.08 }}
                transition={{ duration: 1, delay: 0.2 }}
                className="absolute left-1/2 top-1/2 h-[650px] w-[650px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-accent/40"
              />

              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 0.05 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="absolute left-1/2 top-1/2 h-[400px] w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/30"
              />
            </div>

            {/* ================================================= */}
            {/* TOP LEFT LABEL                                     */}
            {/* ================================================= */}

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5, duration: 0.5 }}
              className="label-mono absolute left-6 top-6 z-50 text-[10px] text-white/50"
            >
              SPIDER-MAN // BRAND NEW DAY
            </motion.div>

            {/* ================================================= */}
            {/* CLOSE BUTTON                                       */}
            {/* ================================================= */}

            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4, duration: 0.4 }}
              onClick={(event) => {
                event.stopPropagation();
                setIsTrailerOpen(false);
              }}
              className="absolute right-6 top-6 z-50 flex h-12 w-12 items-center justify-center border border-white/30 text-white transition-all duration-300 hover:border-accent hover:bg-accent hover:text-ink"
              aria-label="Close trailer"
            >
              <X size={20} />
            </motion.button>

            {/* ================================================= */}
            {/* TRAILER CONTAINER                                  */}
            {/* ================================================= */}

            <motion.div
              initial={{
                scale: 0.75,
                opacity: 0,
                y: 30,
              }}
              animate={{
                scale: 1,
                opacity: 1,
                y: 0,
              }}
              exit={{
                scale: 0.85,
                opacity: 0,
                y: 20,
              }}
              transition={{
                duration: 0.7,
                delay: 0.25,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="relative z-40 w-full max-w-6xl px-4"
              onClick={(event) => event.stopPropagation()}
            >
              {/* THWIP label */}
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7, duration: 0.4 }}
                className="label-mono mb-4 text-center text-[10px] tracking-[0.3em] text-white/50"
              >
                THWIP // NOW PLAYING
              </motion.p>

              {/* Video frame */}
              <div className="relative aspect-video w-full overflow-hidden border border-white/20 bg-black shadow-2xl">
                {/* Top red accent line */}
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: 0.5, duration: 0.8 }}
                  className="absolute left-0 top-0 z-20 h-[2px] w-full origin-left bg-accent"
                />

                <iframe
                  className="h-full w-full"
                  src={TRAILER_URL}
                  title="Spider-Man: Brand New Day Trailer"
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                />
              </div>

              {/* Bottom label */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.9, duration: 0.5 }}
                className="label-mono mt-4 text-center text-[9px] text-white/30"
              >
                PRESS ESC TO CLOSE
              </motion.p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}