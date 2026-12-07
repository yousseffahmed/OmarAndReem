"use client";

import { domAnimation, LazyMotion } from "motion/react";
import { AudioLines, VolumeX } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { wedding } from "@/config/wedding";
import { Envelope } from "./envelope";

type Phase = "closed" | "opening" | "open";

const track = wedding.musicEnabled
  ? (wedding.musicStoragePath ? "/api/music" : wedding.previewMode ? wedding.previewMusicUrl : null)
  : null;

const petals = [
  [8, 15, 12, -3], [73, 24, 17, -8], [38, 9, 14, -6], [88, 12, 19, -15],
  [23, 5, 16, -9], [56, 11, 20, -5], [92, 16, 15, -4], [64, 8, 16, -11],
  [14, 9, 20, -15], [46, 8, 16, -2], [81, 10, 19, -1], [33, 9, 17, -12],
];

export function Invitation({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<Phase>("closed");
  const [playing, setPlaying] = useState(false);
  const openingStarted = useRef(false);
  const audio = useRef<HTMLAudioElement>(null);
  const invite = useRef<HTMLElement>(null);

  function playMusic() {
    void audio.current?.play().catch(() => setPlaying(false));
  }

  function openInvitation() {
    if (openingStarted.current) return;
    openingStarted.current = true;
    setPhase("opening");
    playMusic();
  }

  useEffect(() => {
    if (phase !== "open") return;
    (invite.current?.querySelector("h1") ?? invite.current)?.focus({ preventScroll: true });
  }, [phase]);

  return (
    <LazyMotion features={domAnimation} strict>
      <div className="invitation-frame" data-phase={phase}>
        {track && (
          <audio
            ref={audio}
            src={track}
            preload="none"
            loop
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onError={() => setPlaying(false)}
          />
        )}
        <main
          ref={invite}
          className="invitation-paper"
          tabIndex={-1}
          hidden={phase === "closed"}
          inert={phase !== "open"}
        >
          {children}
        </main>
        {phase === "open" && (
          <>
            <div className="petals" aria-hidden="true">
              {petals.map(([x, size, duration, delay], index) => (
                <i key={x} className={index % 3 === 0 ? "petal" : "blossom"} style={{
                  left: `${x}%`, width: size, animationDuration: `${duration}s`, animationDelay: `${delay}s`,
                }} />
              ))}
            </div>
            {track && <button
              type="button"
              className="music-toggle"
              aria-label={playing ? "Pause music" : "Play music"}
              onClick={() => playing ? audio.current?.pause() : playMusic()}
            >
              {playing ? <AudioLines size={21} /> : <VolumeX size={20} />}
            </button>}
          </>
        )}
        {phase !== "open" && (
          <Envelope opening={phase === "opening"} onOpen={openInvitation} onFinish={() => setPhase("open")} />
        )}
      </div>
    </LazyMotion>
  );
}
