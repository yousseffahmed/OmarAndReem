"use client";

import { useLayoutEffect, useRef } from "react";
import { animation } from "@/config/animations";

const timing = animation.envelope;
const settle = "cubic-bezier(.22,.61,.32,1)";
const unseal = "cubic-bezier(.40,.08,.20,1)";
type Cue = readonly [time: number, values: Keyframe];

export function useEnvelopeOpening(opening: boolean, onFinish: () => void) {
  const screen = useRef<HTMLDivElement>(null);
  const clock = useRef<Animation | null>(null);

  useLayoutEffect(() => {
    const root = screen.current;
    if (!root || !opening) return;
    const layer = (name: string) => root.querySelector<HTMLElement>(`[data-envelope-layer="${name}"]`)!;
    if (typeof root.animate !== "function") {
      onFinish();
      return;
    }

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = reduced ? timing.reduced : timing.finish;
    const tracks: Animation[] = [];
    const animate = (element: HTMLElement, cues: readonly Cue[]) => {
      const frames = cues.map(([time, values]) => ({ ...values, offset: time / duration }));
      const last = frames.at(-1)!;
      // Hold finished layers instead of interpolating back to their CSS resting styles.
      if (last.offset < 1) frames.push({ ...last, offset: 1 });
      const track = element.animate(frames, {
        duration, fill: "both",
      });
      tracks.push(track);
      return track;
    };

    if (reduced) {
      root.dataset.openingStage = "reduced-reveal";
      clock.current = animate(root, [[0, { opacity: 1 }], [duration, { opacity: 0, easing: "ease-out" }]]);
    } else {
      const envelope = layer("shell");
      const height = envelope.clientHeight;
      const inset = envelope.offsetTop;
      // Leave room for the back of the flap above its hinge on shorter screens.
      const flapRatio = Math.max(0, Math.min(1, (inset - 15) / (height * .71 * 1.21)));
      const openAngle = Math.min(169, 180 - Math.acos(flapRatio) * 180 / Math.PI);
      const rise = -Math.min(height * .625, inset + height * .09 - 12);
      const tucked = height * .375;
      const present = Math.min(rise, Math.round((root.clientHeight * .36) - inset - height * .46));
      const card = layer("card");
      const paper = layer("handoff");
      const intro = root.parentElement?.querySelector<HTMLElement>(".intro .section-content");
      const finalNames = intro?.querySelector<HTMLElement>(".couple-heading");
      const cardNames = card.querySelector<HTMLElement>(".card-names")!;
      const centerY = (node: HTMLElement) => {
        const bounds = node.getBoundingClientRect();
        return bounds.top + bounds.height / 2;
      };
      const handoffScale = finalNames ? Math.min(1.8, Math.max(1.2,
        parseFloat(getComputedStyle(finalNames).fontSize) / parseFloat(getComputedStyle(cardNames).fontSize),
      )) : 1.32;
      const handoffY = finalNames ? centerY(finalNames) - centerY(card) -
        (centerY(cardNames) - centerY(card)) * handoffScale : present + 16;
      const cardTransform = (y: number, scale: number, tilt: number) =>
        `perspective(950px) translate3d(0, ${y}px, 0) scale(${scale}) rotateX(${tilt}deg)`;
      const sheet = paper.getBoundingClientRect();
      const printed = card.getBoundingClientRect();
      const scaleUp = .06;
      const cardEdges = [
        printed.top + present - printed.height * scaleUp - sheet.top,
        sheet.right - printed.right - printed.width * scaleUp,
        sheet.bottom - printed.bottom - present - printed.height * scaleUp,
        printed.left - printed.width * scaleUp - sheet.left,
      ].map(value => `${Math.max(0, value)}px`).join(" ");
      const cardMask = `inset(${cardEdges} round 2px)`;

      clock.current = animate(layer("backdrop"), [
        [0, { opacity: 1 }], [timing.dissolve - 40, { opacity: 1, easing: "ease-in-out" }],
        [duration, { opacity: 0 }],
      ]);
      animate(paper, [
        [0, { clipPath: cardMask, opacity: 0 }],
        [timing.dissolve, { clipPath: cardMask, opacity: 0, easing: settle }],
        [duration - 190, { clipPath: "inset(0 round 0)", opacity: .82, easing: "ease-out" }],
        [duration, { clipPath: "inset(0 round 0)", opacity: 0 }],
      ]);

      animate(layer("seal"), [
        [0, { transform: "scale(1)", opacity: 1, easing: "ease-out" }],
        [125, { transform: "scale(.94)", opacity: 1, easing: "ease-out" }],
        [270, { transform: "scale(1)", opacity: 1 }],
        [timing.sealStart, {
          transform: "scale(1)", opacity: 1, easing: unseal,
          boxShadow: "0 5px 9px #32302180, inset 0 1px 3px #fffdf5, inset 1px -2px 4px #8c774a7a",
        }],
        [timing.sealReleased, {
          transform: "translate3d(40%, 18%, 0) rotate(17deg) scale(1.075)", opacity: 1, easing: "ease-in",
          boxShadow: "-4px 11px 15px #32302150, inset 0 1px 3px #fffdf5, inset 1px -2px 4px #8c774a7a",
        }],
        [timing.sealEnd, {
          transform: "translate3d(62%, 64%, 0) rotate(28deg) scale(.94)", opacity: 0,
          boxShadow: "-7px 17px 21px #32302116, inset 0 1px 3px #fffdf5, inset 1px -2px 4px #8c774a7a",
        }],
      ]);

      animate(layer("hinge"), [
        [0, { zIndex: 4 }],
        [timing.flapTurn, { zIndex: 4, easing: "steps(1, end)" }],
        [timing.flapEnd - 55, { zIndex: 1 }],
        [duration, { zIndex: 1 }],
      ]);
      animate(layer("flap"), [
        [0, { transform: "rotateX(0deg)" }],
        [timing.flapStart, { transform: "rotateX(0deg)", easing: "cubic-bezier(.4,0,.45,1)" }],
        [timing.flapTurn, { transform: "rotateX(98deg)", easing: settle }],
        [timing.flapEnd, { transform: `rotateX(${openAngle}deg)` }],
      ]);
      animate(layer("lining"), [
        [0, { opacity: 0 }], [timing.flapStart, { opacity: 0, easing: "ease-out" }],
        [timing.flapEnd - 90, { opacity: 1 }],
      ]);

      const cardStart = cardTransform(tucked, 1, 0);
      const cardClear = cardTransform(rise, 1, -4);
      const cardPresent = cardTransform(present, 1.12, 0);
      animate(layer("card-guide"), [
        [0, { zIndex: 2, clipPath: "inset(-100vmax -30vmax 0px)", easing: "steps(1,end)" }],
        [timing.cardClear, { zIndex: 6, clipPath: "inset(-100vmax -30vmax -100vmax)" }],
      ]);
      animate(card, [
        [0, { transform: cardStart, visibility: "hidden", opacity: 1 }],
        [timing.flapEnd - 86, { transform: cardStart, visibility: "hidden", opacity: 1 }],
        [timing.flapEnd - 85, { transform: cardStart, visibility: "visible", opacity: 1 }],
        [timing.cardStart, { transform: cardStart, opacity: 1, easing: "cubic-bezier(.26,.64,.32,1)" }],
        [timing.cardClear, { transform: cardClear, opacity: 1, easing: settle }],
        [timing.cardPresented, { transform: cardPresent, opacity: 1 }],
        [timing.dissolve, { transform: cardPresent, opacity: 1, easing: settle }],
        [duration - 145, { transform: cardTransform(handoffY, handoffScale, 0), opacity: .56 }],
        [duration, { transform: cardTransform(handoffY, handoffScale, 0), opacity: 0 }],
      ]);
      for (const line of card.querySelectorAll<HTMLElement>(".card-lettering > :not(.card-names)")) {
        animate(line, [[0, { opacity: 1 }], [timing.dissolve, { opacity: 1 }], [timing.revealText, { opacity: 0 }]]);
      }
      if (intro) animate(intro, [
        [0, { opacity: 0 }], [timing.revealText, { opacity: 0, easing: settle }],
        [duration, { opacity: 1 }],
      ]);
      if (finalNames) {
        const inkStart = getComputedStyle(finalNames).direction === "rtl"
          ? "inset(-22% -12% -40% 95%)" : "inset(-22% 95% -40% -12%)";
        animate(finalNames, [
          [0, { clipPath: inkStart }],
          [timing.revealText, { clipPath: inkStart, easing: settle }],
          [duration, { clipPath: "inset(-22% -12% -40% -12%)" }],
        ]);
      }

      const paperLayers = ["back", "hinge", "pocket"];
      for (const name of paperLayers) {
        animate(layer(name), [
          [0, { opacity: 1, transform: "translate3d(0,0,0) scale(1)" }],
          [timing.cardClear, { opacity: 1, transform: "translate3d(0,0,0) scale(1)", easing: "ease-in-out" }],
          [duration - 65, { opacity: 0, transform: "translate3d(0,26px,0) scale(.94)" }],
        ]);
      }

      // Older devices can use the bitmap beneath the canvas if it fails to initialise.
      animate(layer("ribbon"), [
        [0, { opacity: 1 }], [timing.sealReleased - 90, { opacity: 1, easing: "ease-out" }],
        [timing.ribbonEnd, { opacity: 0 }],
      ]);
    }

    let running = true;
    let frame = 0;
    let stage = "";
    const inspect = () => {
      const now = Number(clock.current?.currentTime ?? 0);
      const current = now >= timing.dissolve ? "revealing-invitation"
        : now >= timing.cardClear ? "presenting-card"
        : now >= timing.cardStart ? "extracting-card"
        : now >= timing.flapStart ? "opening-flap"
        : now >= timing.sealStart ? "releasing-seal"
        : now >= timing.ribbonStart ? "releasing-ribbon" : "touch";
      if (current !== stage) {
        stage = current;
        root.dataset.openingStage = current;
      }
      frame = requestAnimationFrame(inspect);
    };

    if (!reduced) frame = requestAnimationFrame(inspect);
    const finish = () => {
      if (!running) return;
      running = false;
      cancelAnimationFrame(frame);
      onFinish();
    };
    const recovery = window.setTimeout(finish, duration + 450);
    void clock.current.finished.then(finish, finish);

    return () => {
      running = false;
      cancelAnimationFrame(frame);
      window.clearTimeout(recovery);
      tracks.forEach((track) => track.cancel());
      clock.current = null;
    };
  }, [opening, onFinish]);

  return { screen, clock };
}
