import TrackComparator from "./components/TrackComparator";

export default function Home() {
  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-100">
      <header className="border-b border-neutral-800 px-8 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-fuchsia-500 to-indigo-500 flex items-center justify-center font-bold">K</div>
          <h1 className="text-xl font-semibold tracking-tight">KIP Hub</h1>
        </div>
        <span className="text-xs text-neutral-500 uppercase tracking-widest">Music Comparator</span>
      </header>

      <section className="max-w-6xl mx-auto px-6 pt-12 pb-6">
        <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
          Compare music & vocals,
          <span className="block text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-400 to-indigo-400">side by side.</span>
        </h2>
        <p className="mt-4 text-neutral-400 max-w-2xl">
          A two-track timeline editor. Mix the backing track and the acapella in real time — like GarageBand, in your browser.
        </p>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-24">
        <TrackComparator />
      </section>
    </main>
  );
}
