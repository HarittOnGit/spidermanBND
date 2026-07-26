// Reusable framer-motion variants and helpers shared across sections.

export const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 1, ease: [0.22, 1, 0.36, 1], delay: i * 0.15 },
  }),
}

export const fadeIn = {
  hidden: { opacity: 0 },
  show: (i = 0) => ({
    opacity: 1,
    transition: { duration: 1.2, ease: "easeOut", delay: i * 0.2 },
  }),
}

export const blurReveal = {
  hidden: { opacity: 0, filter: "blur(16px)", y: 30 },
  show: (i = 0) => ({
    opacity: 1,
    filter: "blur(0px)",
    y: 0,
    transition: { duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: i * 0.15 },
  }),
}

export const scaleIn = {
  hidden: { opacity: 0, scale: 0.92 },
  show: {
    opacity: 1,
    scale: 1,
    transition: { duration: 1.2, ease: [0.22, 1, 0.36, 1] },
  },
}

// Framer viewport config used for scroll-triggered reveals.
export const inView = { once: true, amount: 0.4 }
