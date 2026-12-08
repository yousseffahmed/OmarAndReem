"use client";

import { domAnimation, LazyMotion } from "motion/react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useLanguage } from "@/i18n/language-provider";
import type { RsvpReceipt } from "@/lib/rsvp";
import { KeepsakeNavigation } from "./keepsake-navigation";
import { LanguageToggle } from "./language-toggle";
import { Envelope } from "./envelope/envelope";
import { useWeddingAudio } from "./use-wedding-audio";
import { ChapterSuspended } from "./animation/animated-section";
import { LanguageDoors } from "./animation/language-doors";
import { useChapterScroll } from "./animation/use-chapter-scroll";
import { useLanguageTransition } from "./animation/use-language-transition";
import { RsvpConfirmation, ThankYouCard } from "./rsvp-confirmation";

type Phase = "closed" | "opening" | "open";

const petals = [
  [2, 13, 22, -4], [7, 9, 25, -10], [12, 11, 29, -14], [17, 8, 24, -6],
  [81, 9, 28, -20], [88, 11, 24, -12], [94, 14, 27, -5], [97, 8, 31, -16],
];

export function Invitation({ children, routeContent, musicSource }: {
  children: ReactNode;
  routeContent: ReactNode;
  musicSource: string | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const privateView = pathname !== "/";
  const { t } = useLanguage();
  const { transition, begin, completeStage } = useLanguageTransition();
  const switching = transition !== null;
  const [phase, setPhase] = useState<Phase>("closed");
  const [receipt, setReceipt] = useState<RsvpReceipt | null>(null);
  const [viewingCard, setViewingCard] = useState(false);
  const { audio, playing, issue, playMusic, toggleMusic, onPlaying, onPause, onError } = useWeddingAudio(musicSource);
  const openingStarted = useRef(false);
  const focusedOnOpen = useRef(false);
  const invite = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const thankYouHeading = useRef<HTMLHeadingElement>(null);
  const invitationScroll = useRef(0);
  const returningToInvitation = useRef(false);
  const pushedCard = useRef(false);
  const keepsakeScroll = useRef<number | null>(null);
  const wasPrivate = useRef(false);
  const [discovery, setDiscovery] = useState<{ x: number; y: number } | null>(null);
  const veil = useRef<HTMLDivElement>(null);
  const discoveryArrived = useRef(false);
  const showCard = phase === "open" && !privateView && viewingCard && receipt !== null;

  useChapterScroll(frame, invite, phase === "open" && !showCard && !privateView);

  const visitKeepsake = useCallback((origin: { x: number; y: number }) => {
    if (keepsakeScroll.current !== null) return;
    keepsakeScroll.current = window.scrollY;
    discoveryArrived.current = false;
    router.prefetch("/our-little-secret");
    setDiscovery(origin);
  }, [router]);

  useLayoutEffect(() => {
    if (!discovery || !veil.current) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const revealing = privateView || discoveryArrived.current;
    discoveryArrived.current = revealing;
    const easing = "cubic-bezier(.26,.6,.2,1)";
    const motion = veil.current.animate(revealing ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 0 }, { opacity: 1 }],
      { duration: reduce ? 65 : revealing ? 410 : 370, fill: "both", easing });
    void motion.finished.then(() => {
      if (revealing) setDiscovery(null);
      else router.push("/our-little-secret", { scroll: false });
    }).catch(() => {});
    return () => motion.cancel();
  }, [discovery, privateView, router]);

  const leaveKeepsake = useCallback(() => {
    if (pathname === "/our-little-secret" && keepsakeScroll.current !== null) router.back();
    else router.replace("/", { scroll: false });
  }, [pathname, router]);

  useLayoutEffect(() => {
    if (privateView !== wasPrivate.current) {
      wasPrivate.current = privateView;
      if (privateView) window.scrollTo({ top: 0, behavior: "instant" });
      else if (keepsakeScroll.current !== null) {
        window.scrollTo({ top: keepsakeScroll.current, behavior: "instant" });
        keepsakeScroll.current = null;
        invite.current?.querySelector<HTMLElement>(".couple-heading")?.focus({ preventScroll: true });
      }
    }
  }, [privateView]);

  const finishOpening = useCallback(() => setPhase("open"), []);

  function openInvitation() {
    if (openingStarted.current) return;
    openingStarted.current = true;
    playMusic();
    setPhase("opening");
  }

  const showThankYou = useCallback((nextReceipt: RsvpReceipt, restore = false) => {
    setReceipt(nextReceipt);
    if (restore && location.hash !== "#thank-you") return;
    if (!restore) {
      invitationScroll.current = window.scrollY;
      if (location.hash !== "#thank-you") {
        history.pushState(history.state, "", "#thank-you");
        pushedCard.current = true;
      }
    }
    setViewingCard(true);
  }, []);

  const hideThankYou = useCallback(() => {
    returningToInvitation.current = true;
    setViewingCard(false);
  }, []);

  function backToInvitation() {
    if (pushedCard.current) {
      pushedCard.current = false;
      history.back();
    } else {
      history.replaceState(history.state, "", `${location.pathname}${location.search}`);
      hideThankYou();
    }
  }

  useEffect(() => {
    function updateCard() {
      if (location.hash === "#thank-you") setViewingCard(true);
      else if (viewingCard) hideThankYou();
    }
    window.addEventListener("popstate", updateCard);
    return () => window.removeEventListener("popstate", updateCard);
  }, [hideThankYou, viewingCard]);

  useLayoutEffect(() => {
    if (showCard) {
      window.scrollTo({ top: 0, behavior: "instant" });
      thankYouHeading.current?.focus({ preventScroll: true });
    } else if (returningToInvitation.current) {
      returningToInvitation.current = false;
      window.scrollTo({ top: invitationScroll.current, behavior: "instant" });
      invite.current?.querySelector<HTMLElement>(".rsvp-reopen")?.focus({ preventScroll: true });
    }
  }, [showCard]);

  useEffect(() => {
    if (phase !== "open" || privateView || switching || showCard || focusedOnOpen.current) return;
    focusedOnOpen.current = true;
    (invite.current?.querySelector("h1") ?? invite.current)?.focus({ preventScroll: true });
  }, [phase, privateView, switching, showCard]);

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
      <div ref={frame} className="invitation-frame" data-private-view={privateView || undefined} data-discovering={Boolean(discovery) || undefined} data-phase={phase} data-thank-you={showCard || undefined} data-language-transition={transition?.stage}>
        <span className="chapter-ruler" aria-hidden="true" />
        <header className="invitation-rail">
          <LanguageToggle target={transition?.target} onSwitch={begin} />
          {phase === "open" && !showCard && !privateView && (
            <div className="chapter-progress" aria-hidden="true">
              <i data-marker="announcement" />
              <i data-marker="date" />
              <i data-marker="venue" />
              <i data-marker="guestbook" />
            </div>
          )}
          {(phase === "open" || privateView) && musicSource && <button
            type="button"
            className="music-toggle"
            aria-label={playing ? t.pauseMusic : t.playMusic}
            data-audio-issue={issue ?? undefined}
            title={issue && issue !== "blocked" ? t.musicUnavailable : undefined}
            data-playing={playing}
            onClick={toggleMusic}
          >
            <span className="vinyl-record" aria-hidden="true">
              <span className="vinyl-label">
                <Image src="/icons/or-monogram.svg" alt="" width={16} height={16} />
              </span>
            </span>
          </button>}
        </header>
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
            hidden={phase === "closed" || showCard || privateView}
            inert={phase !== "open" || showCard || privateView}
          >
            <RsvpConfirmation.Provider value={showThankYou}>
              <KeepsakeNavigation.Provider value={{ visit: visitKeepsake, returnToInvitation: leaveKeepsake }}>
                <ChapterSuspended.Provider value={switching || phase === "closed" || showCard || privateView}>{children}</ChapterSuspended.Provider>
              </KeepsakeNavigation.Provider>
            </RsvpConfirmation.Provider>
          </main>
          <KeepsakeNavigation.Provider value={{ visit: visitKeepsake, returnToInvitation: leaveKeepsake }}>
            {routeContent}
          </KeepsakeNavigation.Provider>
          {showCard && <ThankYouCard receipt={receipt} heading={thankYouHeading} onBack={backToInvitation} />}
          {phase === "open" && !showCard && !privateView && (
            <div className="petals" aria-hidden="true">
              {petals.map(([x, size, duration, delay], index) => (
                <i key={x} className={index % 3 === 0 ? "petal" : "blossom"} style={{
                  left: `${x}%`, width: size, animationDuration: `${duration}s`, animationDelay: `${delay}s`,
                }} />
              ))}
            </div>
          )}
          {phase !== "open" && !privateView && (
            <Envelope opening={phase === "opening"} covered={transition?.stage === "covered"} onOpen={openInvitation} onFinish={finishOpening} />
          )}
        </div>
        {discovery && <div ref={veil} className="keepsake-discovery-veil" data-arrival={privateView || undefined}
          style={{ "--veil-x": `${discovery.x}px`, "--veil-y": `${discovery.y}px` } as CSSProperties} aria-hidden="true">
          <svg width="21" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 20C8 16 3 13 3 8.6A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 9 1.6C21 13 16 16 12 20Z" stroke="currentColor" strokeWidth="1.25" /></svg>
        </div>}
        {transition && <LanguageDoors stage={transition.stage} reduced={transition.reduced} onFinish={completeStage} />}
      </div>
    </LazyMotion>
  );
}
