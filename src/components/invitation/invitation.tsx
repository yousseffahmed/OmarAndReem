"use client";

import { domAnimation, LazyMotion } from "motion/react";
import { AudioLines, VolumeX } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useLanguage } from "@/i18n/language-provider";
import { LanguageToggle } from "./language-toggle";
import { Envelope } from "./envelope/envelope";
import { useWeddingAudio } from "./use-wedding-audio";
import { ChapterSuspended } from "./animation/animated-section";
import { LanguageDoors } from "./animation/language-doors";
import { useLanguageTransition } from "./animation/use-language-transition";

type Phase = "closed" | "opening" | "open";

const petals = [
  [8, 15, 12, -3], [73, 24, 17, -8], [38, 9, 14, -6], [88, 12, 19, -15],
  [23, 5, 16, -9], [56, 11, 20, -5], [92, 16, 15, -4], [64, 8, 16, -11],
  [14, 9, 20, -15], [46, 8, 16, -2], [81, 10, 19, -1], [33, 9, 17, -12],
];

export function Invitation({ children, musicSource }: { children: ReactNode; musicSource: string | null }) {
  const { t } = useLanguage();
  const { transition, begin, completeStage } = useLanguageTransition();
  const switching = transition !== null;
  const [phase, setPhase] = useState<Phase>("closed");
  const { audio, playing, issue, playMusic, toggleMusic, onPlaying, onPause, onError } = useWeddingAudio(musicSource);
  const openingStarted = useRef(false);
  const focusedOnOpen = useRef(false);
  const invite = useRef<HTMLElement>(null);

  const finishOpening = useCallback(() => setPhase("open"), []);

  function openInvitation() {
    if (openingStarted.current) return;
    openingStarted.current = true;
    playMusic();
    setPhase("opening");
  }

  useEffect(() => {
    if (phase !== "open" || switching || focusedOnOpen.current) return;
    focusedOnOpen.current = true;
    (invite.current?.querySelector("h1") ?? invite.current)?.focus({ preventScroll: true });
  }, [phase, switching]);

  useEffect(() => {
    const update = () => document.documentElement.toggleAttribute("data-tab-hidden", document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      document.removeEventListener("visibilitychange", update);
      document.documentElement.removeAttribute("data-tab-hidden");
    };
  }, []);

  return (
    <LazyMotion features={domAnimation} strict>
      <div className="invitation-frame" data-phase={phase} data-language-transition={transition?.stage}>
        <LanguageToggle target={transition?.target} onSwitch={begin} />
        <div className="invitation-scene" inert={switching}>
          {musicSource && (
            <audio
              ref={audio}
              src={musicSource}
              preload="metadata"
              loop
              onPlaying={onPlaying}
              onPause={onPause}
              onError={onError}
            />
          )}
          <main
            ref={invite}
            className="invitation-paper"
            tabIndex={-1}
            hidden={phase === "closed"}
            inert={phase !== "open"}
          >
            <ChapterSuspended.Provider value={switching || phase === "closed"}>{children}</ChapterSuspended.Provider>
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
              {musicSource && <button
                type="button"
                className="music-toggle"
                aria-label={playing ? t.pauseMusic : t.playMusic}
                data-audio-issue={issue ?? undefined}
                title={issue && issue !== "blocked" ? t.musicUnavailable : undefined}
                onClick={toggleMusic}
              >
                {playing ? <AudioLines size={21} /> : <VolumeX size={20} />}
              </button>}
            </>
          )}
          {phase !== "open" && (
            <Envelope opening={phase === "opening"} covered={transition?.stage === "covered"} onOpen={openInvitation} onFinish={finishOpening} />
          )}
        </div>
        {transition && <LanguageDoors stage={transition.stage} reduced={transition.reduced} onFinish={completeStage} />}
      </div>
    </LazyMotion>
  );
}
