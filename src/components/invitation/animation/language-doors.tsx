import type { CSSProperties } from "react";
import { animation } from "@/config/animations";
import Image from "next/image";
import type { DoorStage } from "./use-language-transition";

const timing = animation.language;
const style = {
  "--door-close": `${timing.close}ms`,
  "--door-open": `${timing.open}ms`,
  "--door-fade": `${timing.reducedFade}ms`,
} as CSSProperties;

export function LanguageDoors({ stage, reduced, onFinish }: {
  stage: DoorStage;
  reduced: boolean;
  onFinish: (stage: DoorStage) => void;
}) {
  return (
    <div
      className="language-doors"
      data-stage={stage}
      data-reduced={reduced}
      style={style}
      aria-hidden="true"
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget || event.animationName.startsWith("door-right-")) onFinish(stage);
      }}
    >
      <div className="stationery-door stationery-door--left"><div className="door-floral" /></div>
      <div className="stationery-door stationery-door--right"><div className="door-floral" /></div>
      <span className="door-medallion"><Image src="/icons/or-monogram.svg" alt="" width={49} height={49} /></span>
    </div>
  );
}
