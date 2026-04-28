"use client";

import { useEffect, useRef, useState, useCallback } from "react";

type TrackKind = "music" | "vocal";

const TRACKS: { kind: TrackKind; label: string; src: string; color: string; accent: string }[] = [
  { kind: "music", label: "Music", src: "/audio/music.mp3", color: "from-indigo-500/40 to-indigo-500/10", accent: "bg-indigo-500" },
  { kind: "vocal", label: "Vocal", src: "/audio/vocals.mp3", color: "from-fuchsia-500/40 to-fuchsia-500/10", accent: "bg-fuchsia-500" },
];

function fmt(t: number) {
  if (!isFinite(t)) return "0:00";
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function TrackComparator() {
  const musicRef = useRef<HTMLAudioElement | null>(null);
  const vocalRef = useRef<HTMLAudioElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const [duration, setDuration] = useState(0);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [musicVol, setMusicVol] = useState(1);
  const [vocalVol, setVocalVol] = useState(1);
  const [musicPeaks, setMusicPeaks] = useState<number[] | null>(null);
  const [vocalPeaks, setVocalPeaks] = useState<number[] | null>(null);

  // Decode audio for waveforms
  useEffect(() => {
    let cancelled = false;
    const buildPeaks = async (url: string, samples = 400) => {
      const res = await fetch(url);
      const buf = await res.arrayBuffer();
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ac = new Ctx();
      const audio = await ac.decodeAudioData(buf);
      const ch = audio.getChannelData(0);
      const block = Math.floor(ch.length / samples);
      const peaks: number[] = [];
      for (let i = 0; i < samples; i++) {
        let max = 0;
        const start = i * block;
        const end = start + block;
        for (let j = start; j < end; j += 64) {
          const v = Math.abs(ch[j] || 0);
          if (v > max) max = v;
        }
        peaks.push(max);
      }
      ac.close();
      return peaks;
    };

    (async () => {
      try {
        const [m, v] = await Promise.all([buildPeaks("/audio/music.mp3"), buildPeaks("/audio/vocals.mp3")]);
        if (cancelled) return;
        setMusicPeaks(m);
        setVocalPeaks(v);
      } catch (e) {
        console.error("Waveform decode failed", e);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // Sync volumes
  useEffect(() => {
    if (musicRef.current) musicRef.current.volume = musicVol;
  }, [musicVol]);
  useEffect(() => {
    if (vocalRef.current) vocalRef.current.volume = vocalVol;
  }, [vocalVol]);

  // Loaded metadata
  const onLoaded = () => {
    const m = musicRef.current;
    const v = vocalRef.current;
    if (m && v && m.duration && v.duration) {
      setDuration(Math.max(m.duration, v.duration));
    }
  };

  // RAF playhead
  useEffect(() => {
    const tick = () => {
      const m = musicRef.current;
      if (m) setTime(m.currentTime);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const togglePlay = useCallback(async () => {
    const m = musicRef.current;
    const v = vocalRef.current;
    if (!m || !v) return;
    if (playing) {
      m.pause();
      v.pause();
      setPlaying(false);
    } else {
      // Re-sync to music's current time
      v.currentTime = m.currentTime;
      await Promise.all([m.play(), v.play()]);
      setPlaying(true);
    }
  }, [playing]);

  const seek = useCallback((t: number) => {
    const clamped = Math.max(0, Math.min(duration || 0, t));
    if (musicRef.current) musicRef.current.currentTime = clamped;
    if (vocalRef.current) vocalRef.current.currentTime = clamped;
    setTime(clamped);
  }, [duration]);

  const onEnded = () => {
    setPlaying(false);
    seek(0);
  };

  return (
    <div className="rounded-2xl border border-neutral-800 bg-neutral-900/50 backdrop-blur p-6">
      <audio ref={musicRef} src="/audio/music.mp3" preload="auto" onLoadedMetadata={onLoaded} onEnded={onEnded} />
      <audio ref={vocalRef} src="/audio/vocals.mp3" preload="auto" onLoadedMetadata={onLoaded} />

      {/* Transport */}
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={togglePlay}
          className="w-12 h-12 rounded-full bg-white text-neutral-900 flex items-center justify-center hover:scale-105 transition-transform"
          aria-label={playing ? "Pause" : "Play"}
        >
          {playing ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
          )}
        </button>
        <button
          onClick={() => seek(0)}
          className="px-3 h-10 rounded-lg border border-neutral-700 text-sm hover:bg-neutral-800"
        >
          Restart
        </button>
        <div className="ml-auto font-mono text-sm text-neutral-400 tabular-nums">
          {fmt(time)} <span className="text-neutral-600">/</span> {fmt(duration)}
        </div>
      </div>

      {/* Tracks */}
      <div className="space-y-4">
        {TRACKS.map((track) => {
          const peaks = track.kind === "music" ? musicPeaks : vocalPeaks;
          const vol = track.kind === "music" ? musicVol : vocalVol;
          const setVol = track.kind === "music" ? setMusicVol : setVocalVol;
          return (
            <div key={track.kind} className="flex items-stretch gap-4">
              {/* Header / volume */}
              <div className="w-44 shrink-0 rounded-xl bg-neutral-900 border border-neutral-800 p-3 flex flex-col justify-between">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${track.accent}`} />
                  <span className="text-sm font-semibold">{track.label}</span>
                </div>
                <div>
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-widest text-neutral-500 mb-1">
                    <span>Volume</span>
                    <span className="font-mono text-neutral-300">{Math.round(vol * 100)}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={vol}
                    onChange={(e) => setVol(parseFloat(e.target.value))}
                    className="w-full accent-white"
                  />
                </div>
              </div>

              {/* Waveform timeline */}
              <Timeline
                peaks={peaks}
                color={track.color}
                accent={track.accent}
                progress={duration ? time / duration : 0}
                onSeek={(ratio) => seek(ratio * (duration || 0))}
              />
            </div>
          );
        })}
      </div>

      <p className="mt-6 text-xs text-neutral-500">
        Click anywhere on a track to scrub. Both tracks stay locked in sync — adjust each volume to isolate the backing track or the acapella.
      </p>
    </div>
  );
}

function Timeline({
  peaks,
  color,
  accent,
  progress,
  onSeek,
}: {
  peaks: number[] | null;
  color: string;
  accent: string;
  progress: number;
  onSeek: (ratio: number) => void;
}) {
  const ref = useRef<HTMLDivElement | null>(null);

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    onSeek(Math.max(0, Math.min(1, ratio)));
  };

  return (
    <div
      ref={ref}
      onClick={handleClick}
      className={`flex-1 h-24 rounded-xl border border-neutral-800 bg-gradient-to-b ${color} relative overflow-hidden cursor-pointer select-none`}
    >
      {/* Gridlines */}
      <div className="absolute inset-0 flex">
        {Array.from({ length: 16 }).map((_, i) => (
          <div key={i} className="flex-1 border-r border-white/5 last:border-r-0" />
        ))}
      </div>

      {/* Waveform */}
      <div className="absolute inset-0 flex items-center px-2 gap-[1px]">
        {peaks
          ? peaks.map((p, i) => (
              <div
                key={i}
                className="flex-1 bg-white/70 rounded-sm"
                style={{ height: `${Math.max(2, p * 90)}%` }}
              />
            ))
          : <div className="w-full text-center text-xs text-neutral-500">Loading waveform…</div>}
      </div>

      {/* Played overlay */}
      <div
        className={`absolute top-0 bottom-0 left-0 ${accent} opacity-25 pointer-events-none`}
        style={{ width: `${progress * 100}%` }}
      />

      {/* Playhead */}
      <div
        className="absolute top-0 bottom-0 w-px bg-white pointer-events-none"
        style={{ left: `${progress * 100}%` }}
      >
        <div className="absolute -top-0.5 -left-1 w-2 h-2 bg-white rounded-full" />
      </div>
    </div>
  );
}
