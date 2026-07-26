import { useState, useEffect } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Menu, X } from "lucide-react"

const LINKS = [
  { label: "CITY", id: "city" },
  { label: "WEB", id: "web" },
  { label: "MASK", id: "mask" },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener("scroll", onScroll)
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const scrollTo = (id) => {
    setOpen(false)
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: "smooth" })
  }

  return (
    <>
      <motion.header
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 1, delay: 0.4 }}
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
          scrolled ? "bg-ink/70 backdrop-blur-md" : "bg-transparent"
        }`}
      >
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 md:px-10">
          <button
            onClick={() => scrollTo("hero")}
            className="group flex items-center gap-2"
            aria-label="Back to top"
          >
            <span className="h-2 w-2 rounded-full bg-accent transition-transform duration-300 group-hover:scale-150" />
            <span className="label-mono text-xs text-foreground md:text-sm">SPIDER-MAN</span>
          </button>

          <div className="hidden items-center gap-10 md:flex">
            {LINKS.map((link) => (
              <button
                key={link.id}
                onClick={() => scrollTo(link.id)}
                className="label-mono group relative text-xs text-muted transition-colors hover:text-foreground"
              >
                {link.label}
                <span className="absolute -bottom-2 left-0 h-px w-0 bg-accent transition-all duration-300 group-hover:w-full" />
              </button>
            ))}
          </div>

          <button
            onClick={() => setOpen(true)}
            className="text-foreground md:hidden"
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="fixed inset-0 z-[70] flex flex-col bg-ink md:hidden"
          >
            <div className="flex items-center justify-between px-6 py-5">
              <span className="label-mono text-xs text-foreground">SPIDER-MAN</span>
              <button onClick={() => setOpen(false)} aria-label="Close menu" className="text-foreground">
                <X size={24} />
              </button>
            </div>
            <div className="flex flex-1 flex-col items-center justify-center gap-10">
              {LINKS.map((link, i) => (
                <motion.button
                  key={link.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.1 }}
                  onClick={() => scrollTo(link.id)}
                  className="text-cinematic text-5xl text-foreground"
                >
                  {link.label}
                </motion.button>
              ))}
            </div>
            <p className="label-mono pb-10 text-center text-[10px] text-muted">
              A FAN-MADE CONCEPT
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
