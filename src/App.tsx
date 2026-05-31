import { Garage } from "./components/Garage";
import { Hero } from "./components/Hero";
import { Navbar } from "./components/Navbar";
import { PerformanceSpecs } from "./components/PerformanceSpecs";
import { PitStop } from "./components/PitStop";

export default function App() {
  return (
    <main className="min-h-screen bg-black">
      <Navbar />
      <Hero />
      <PerformanceSpecs />
      <Garage />
      <PitStop />
    </main>
  );
}
