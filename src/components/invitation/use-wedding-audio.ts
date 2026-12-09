"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { wedding } from "@/config/wedding";

type AudioIssue = "blocked" | "network" | "decode" | "source" | "notConfigured" | "missingFile" |
  "permissionDenied" | "missingDownloadToken" | "upstream";

export function useWeddingAudio(source: string | null) {
  const audio = useRef<HTMLAudioElement>(null);
  const fade = useRef(0);
  const fadeStarted = useRef(false);
  const canFade = useRef(false);
  const launch = useRef(0);
  const [playing, setPlaying] = useState(false);
  const [issue, setIssue] = useState<AudioIssue | null>(null);
  const playFromDevice = useEffectEvent(playMusic);
  const pauseFromDevice = useEffectEvent(pauseMusic);

  useEffect(() => () => cancelAnimationFrame(fade.current), []);

  useEffect(() => {
    if (!source || !("mediaSession" in navigator) || typeof MediaMetadata === "undefined") return;
    const session = navigator.mediaSession;
    session.metadata = new MediaMetadata({
      title: "Addash Kan Fi Nass (Piano Solo)",
      album: "Omar & Reem",
      artwork: [{ src: "/icons/share-card.webp", sizes: "1200x630", type: "image/webp" }],
    });
    const handlers = [["play", () => playFromDevice()], ["pause", () => pauseFromDevice()]] as const;
    for (const [action, handler] of handlers) {
      try { session.setActionHandler(action, handler); } catch { /* The device may omit this action. */ }
    }
    return () => {
      for (const [action] of handlers) {
        try { session.setActionHandler(action, null); } catch { /* Unsupported action. */ }
      }
      session.metadata = null;
    };
  }, [source]);

  useEffect(() => {
    if (source && "mediaSession" in navigator) navigator.mediaSession.playbackState = playing ? "playing" : "paused";
  }, [source, playing]);

  function playMusic() {
    const element = audio.current;
    if (!element || !element.paused) return;
    const attempt = ++launch.current;
    if (!fadeStarted.current) {
      // On platforms that leave volume under device control, playback still starts here.
      try {
        element.volume = .06;
        canFade.current = element.volume < .1;
      } catch {
        canFade.current = false;
      }
    }
    if (element.error) element.load();
    setIssue(null);
    void element.play().catch((error: unknown) => {
      if (attempt !== launch.current || !element.paused) return;
      if (error instanceof DOMException && error.name === "AbortError") return;
      if (error instanceof DOMException && error.name === "NotAllowedError") {
        setIssue("blocked");
      } else if (!element.error) {
        setIssue("source");
      }
    });
  }

  function onPlaying() {
    const element = audio.current;
    if (!element) return;
    setPlaying(true);
    setIssue(null);
    if (fadeStarted.current) return;
    fadeStarted.current = true;
    if (!canFade.current) return;
    const start = performance.now();
    const initial = element.volume;
    const tick = (now: number) => {
      if (element.paused) return;
      const progress = Math.min(1, (now - start) / wedding.musicFadeMs);
      element.volume = initial + (wedding.musicVolume - initial) * progress;
      if (progress < 1) fade.current = requestAnimationFrame(tick);
    };
    fade.current = requestAnimationFrame(tick);
  }

  function onPause() {
    setPlaying(false);
    cancelAnimationFrame(fade.current);
    if (fadeStarted.current && canFade.current && audio.current) audio.current.volume = wedding.musicVolume;
  }

  function onError() {
    const element = audio.current;
    if (!element?.error) return;
    onPause();
    const code = element.error.code;
    if (code === MediaError.MEDIA_ERR_ABORTED) return;
    setIssue(code === MediaError.MEDIA_ERR_NETWORK ? "network" : code === MediaError.MEDIA_ERR_DECODE ? "decode" : "source");
    if (source !== "/api/music") {
      if (code === MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED && source === wedding.localMusicUrl) {
        void fetch(source, { method: "HEAD" }).then((response) => {
          if (response.status === 404 && element.error) setIssue("missingFile");
        }).catch(() => {});
      }
      return;
    }

    // The audio element exposes a MediaError, not the storage endpoint's HTTP status.
    void fetch(source, { method: "HEAD", redirect: "manual" }).then((response) => {
      if (!element.error) return;
      switch (response.status) {
        case 401:
        case 403: setIssue("permissionDenied"); break;
        case 404: setIssue("missingFile"); break;
        case 424: setIssue("missingDownloadToken"); break;
        case 503: setIssue("notConfigured"); break;
        case 502: setIssue("upstream"); break;
      }
    }).catch(() => {});
  }

  function pauseMusic() {
    ++launch.current;
    audio.current?.pause();
  }

  function toggleMusic() {
    if (audio.current?.paused) playMusic();
    else pauseMusic();
  }

  return { audio, playing, issue, playMusic, toggleMusic, onPlaying, onPause, onError };
}
