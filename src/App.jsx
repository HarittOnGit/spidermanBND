import Navbar from "./components/Navbar.jsx"
import Hero from "./components/Hero.jsx"
import CityExplorer from "./components/CityExplorer.jsx"
import WebOfNewYork from "./components/WebOfNewYork.jsx"
import BehindTheMask from "./components/BehindTheMask.jsx"
import SwingSequence from "./components/SwingSequence.jsx"
import FinalReveal from "./components/FinalReveal.jsx"

export default function App() {
  return (
    <main className="relative bg-ink text-foreground">
      <div className="grain" aria-hidden="true" />
      <Navbar />
      <Hero />
      <CityExplorer />
      <WebOfNewYork />
      <BehindTheMask />
      <SwingSequence />
      <FinalReveal />
    </main>
  )
}
