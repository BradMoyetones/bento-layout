import { BentoGrid } from "@/components/bento/BentoGrid";
import { sampleItems } from "@/data/sample-data";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 xl:p-24 overflow-hidden">
      <div className="w-full max-w-7xl mx-auto flex flex-col items-center gap-12">
        <div className="text-center space-y-4 z-10">
          <h1 className="text-4xl xl:text-6xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white to-white/60">
            Bento Engine MVP
          </h1>
          <p className="text-zinc-400 max-w-xl mx-auto text-sm xl:text-base">
            Fluid coordinate-based layout system with proportional scaling, 
            micro-grid precision, and glassmorphic aesthetics.
          </p>
        </div>
        
        {/* The Grid */}
        <BentoGrid items={sampleItems} />
      </div>
    </main>
  );
}
