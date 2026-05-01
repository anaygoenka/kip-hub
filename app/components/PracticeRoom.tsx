"use client";
import { useState } from "react";
import TrackComparator from "./TrackComparator";
import LyricsView from "./LyricsView";

export default function PracticeRoom() {
  const [time, setTime] = useState(0);
  return (
    <div className="space-y-6">
      <TrackComparator onTime={setTime} />
      <LyricsView time={time} />
    </div>
  );
}
