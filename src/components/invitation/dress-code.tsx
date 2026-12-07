import type { CSSProperties } from "react";
import { wedding } from "@/config/wedding";
import { Reveal } from "./reveal";
import { Flowers, Rule } from "./stationery";

export function DressCode() {
  return (
    <section className="paper-section dress-section" aria-labelledby="dress-heading">
      <Flowers kind="lower-right" className="dress-flowers" />
      <Reveal className="section-content">
        <h2 id="dress-heading">Dress code</h2>
        <Rule small />
        <h3>{wedding.dressCode ?? "Dress code to be announced"}</h3>
        {!!wedding.dressCodeColors.length && (
          <>
            <p className="palette-label">{wedding.dressCodeColors.map(({ name }) => name).join(" · ")}</p>
            <ul className="swatches" aria-label="Dress code colours">
              {wedding.dressCodeColors.map(({ name, hex }) => (
                <li
                  key={name}
                  className="swatch"
                  style={{ "--swatch": hex } as CSSProperties}
                ><span className="sr-only">{name}</span></li>
              ))}
            </ul>
          </>
        )}
        {wedding.dressCodeMessage && <><Rule small /><p className="reading-copy">{wedding.dressCodeMessage}</p></>}
      </Reveal>
    </section>
  );
}
