import TrackComparator from "./components/TrackComparator";

export default function Home() {
  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100">
      <header className="border-b border-neutral-800 px-8 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-pink-400 via-fuchsia-500 to-indigo-500 flex items-center justify-center font-bold">K</div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight">KIP Hub</h1>
            <p className="text-[10px] text-neutral-500 uppercase tracking-[0.2em]">Aashi · Matilde · Rose · Emilia</p>
          </div>
        </div>
        <span className="text-xs text-neutral-500 uppercase tracking-widest">Practice Studio</span>
      </header>

      <section className="max-w-6xl mx-auto px-6 pt-12 pb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-pink-500/30 bg-pink-500/10 text-pink-200 text-xs uppercase tracking-widest mb-5">
          <span className="w-1.5 h-1.5 rounded-full bg-pink-400 animate-pulse" />
          Trainee Mode · Slowed -10%
        </div>
        <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
          For Aashi, Matilde, Rose & Emilia —
          <span className="block text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-fuchsia-400 to-indigo-400">future K-pop stars.</span>
        </h2>
        <p className="mt-4 text-neutral-400 max-w-2xl">
          Four ten-year-olds from India, Portugal, Korea, Jordan and Russia, learning to sing in sync. Ride the backing track, layer in the acapella, and slow it down until every note locks in. Like GarageBand — but built for trainees.
        </p>
        <div className="mt-5 flex flex-wrap gap-2 text-xs">
          <span className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-200">🇮🇳 Aashi</span>
          <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-200">🇵🇹 Matilde</span>
          <span className="px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-200">🇰🇷 Rose</span>
          <span className="px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-200">🇯🇴🇷🇺 Emilia</span>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-24">
        <TrackComparator />
      </section>
    </main>
  );
}
