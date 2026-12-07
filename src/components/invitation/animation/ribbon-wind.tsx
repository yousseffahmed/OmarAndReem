"use client";

import { useEffect, useRef, type CSSProperties, type RefObject } from "react";
import { useReducedMotion } from "motion/react";
import { animation } from "@/config/animations";

const settings = animation.ribbon;
const source = "/assets/envelope/olive-ribbon.webp";
const tau = Math.PI * 2;
const paddingX = settings.padding + 195;
const paddingTop = settings.padding;
const canvasWidth = settings.width + 2 * paddingX;
const canvasHeight = settings.height + paddingTop + 120;
const canvasStyle: CSSProperties = {
  width: `${100 * canvasWidth / settings.width}%`,
  height: `${100 * canvasHeight / settings.height}%`,
  left: `${-100 * paddingX / settings.width}%`,
  top: `${-100 * paddingTop / settings.height}%`,
};

function drawSilk(context: CanvasRenderingContext2D, image: HTMLImageElement, time: number, release: number) {
  const { width, height, stripHeight, looseFrom, mainCycle, rippleCycle, sway, curl, twist } = settings;
  const half = width / 2;
  const anchored = Math.round(height * looseFrom);
  const gust = 0.81 + 0.19 * Math.sin(tau * time / 12.7);
  const main = tau * time / mainCycle;
  const ripple = tau * time / rippleCycle;

  context.clearRect(0, 0, canvasWidth, canvasHeight);
  if (!release) {
    context.drawImage(image, 0, 0, width, anchored, paddingX, paddingTop, width, anchored);
  }

  for (const side of [0, 1]) {
    const phase = side * 1.19;
    const sign = side === 0 ? -1 : 1;
    const x = half * side;
    const pivot = half * (1 - side);
    const vertical = (y: number) => {
      const travel = Math.max(0, (y - anchored) / (height - anchored));
      const drop = release ** 1.6 * (53 + side * 13 + 40 * y / height);
      return y + paddingTop + drop + curl * travel ** 2 * Math.sin(ripple - travel * 2.8 + phase);
    };

    for (let y = release ? 0 : anchored; y < height; y += stripHeight) {
      const nextY = Math.min(y + stripHeight, height);
      const travel = Math.max(0, ((y + nextY) / 2 - anchored) / (height - anchored));
      const strength = travel * travel * gust;
      const swell = Math.sin(main - travel * 2.1 + phase);
      const crease = Math.sin(ripple - travel * 4.5 + phase);
      const shift = strength * sway * (0.74 * swell + 0.26 * crease);
      const pull = sign * release * (168 + side * 7 + 23 * Math.sin(y / height * Math.PI)) + 8 * release * swell;
      const scale = 1 - release * (.12 + .11 * Math.sin(y / height * Math.PI)) +
        strength * twist * (.5 * crease + .5 * swell);
      const left = x + paddingX + pull + shift + sign * pivot * (scale - 1);
      const top = Math.round(vertical(y));
      const bottom = Math.round(vertical(nextY));
      context.drawImage(image, x, y, half, nextY - y, left, top, half * scale, bottom - top);
    }

    const shimmer = Math.sin(main - 2.6 + phase);
    const highlight = context.createLinearGradient(0, anchored + paddingTop, 0, height + paddingTop);
    highlight.addColorStop(0, "transparent");
    highlight.addColorStop(0.66, `rgba(241, 222, 169, ${0.029 + 0.024 * shimmer})`);
    highlight.addColorStop(1, "transparent");
    context.globalCompositeOperation = "source-atop";
    context.fillStyle = highlight;
    context.fillRect(side === 0 ? 0 : half + paddingX, anchored + paddingTop, half + paddingX, height - anchored + 120);
    context.globalCompositeOperation = "source-over";
  }
}

export function RibbonWind({ paused, clock }: { paused: boolean; clock: RefObject<Animation | null> }) {
  const ribbon = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const elapsed = useRef(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const element = ribbon.current;
    const context = canvas.current?.getContext("2d");
    if (!element || !context || reducedMotion || paused) return;

    const image = new Image();
    let frame = 0;
    let last = 0;

    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
    }

    function tick(now: number) {
      if (!last || now - last >= settings.interval - 1) {
        if (last) elapsed.current += Math.min(now - last, 50);
        last = now;
        const { ribbonStart, ribbonEnd } = animation.envelope;
        const time = Number(clock.current?.currentTime ?? 0);
        const progress = Math.max(0, Math.min(1, (time - ribbonStart) / (ribbonEnd - ribbonStart)));
        if (progress === 1) return;
        const release = progress * progress * (3 - 2 * progress);
        drawSilk(context!, image, elapsed.current / 1000, release);
        if (element!.dataset.wind !== "ready") element!.dataset.wind = "ready";
      }
      frame = requestAnimationFrame(tick);
    }

    function updateVisibility() {
      stop();
      if (!document.hidden && image.complete && image.naturalWidth > 0) frame = requestAnimationFrame(tick);
    }

    image.onload = updateVisibility;
    image.src = source;
    document.addEventListener("visibilitychange", updateVisibility);

    return () => {
      stop();
      image.onload = null;
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, [clock, paused, reducedMotion]);

  return (
    <div className="envelope-ribbon" data-envelope-layer="ribbon" ref={ribbon} aria-hidden="true">
      <canvas ref={canvas} width={canvasWidth} height={canvasHeight} style={canvasStyle} />
    </div>
  );
}
