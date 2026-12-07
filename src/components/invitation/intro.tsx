import { coupleNames, wedding } from "@/config/wedding";
import { formatWeddingDate } from "@/lib/wedding-date";
import { Reveal } from "./reveal";
import { Flowers, Rule } from "./stationery";

export function Intro() {
  return (
    <section className="paper-section intro" aria-labelledby="couple">
      <Flowers kind="upper-right" className="intro-flowers" />
      <Flowers kind="breath-arc" className="intro-sprigs" />
      {wedding.previewMode && <p className="preview-note">Preview · sample wedding details</p>}
      <div className="section-content">
        <Reveal>
          <p className="section-italic">Together with their families</p>
          <p className="reading-copy mt-6">{wedding.welcomeMessage}</p>
        </Reveal>
        <Reveal delay={0.08}>
          <h1 className="script couple-heading" id="couple" tabIndex={-1}>{coupleNames}</h1>
          <Rule />
          <p className="section-italic">are getting married</p>
          <p className="reading-copy mt-7">{wedding.celebrationMessage}</p>
          {wedding.weddingDate && <>
            <Rule />
            <p className="intro-date">{formatWeddingDate(wedding.weddingDate, { dateStyle: "long" })}</p>
          </>}
        </Reveal>
      </div>
    </section>
  );
}
