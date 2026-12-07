import { coupleNames, wedding } from "@/config/wedding";
import { formatWeddingDate } from "@/lib/wedding-date";
import { Reveal } from "./reveal";
import { RsvpForm } from "./rsvp-form";
import { Flowers, Rule } from "./stationery";

export function Rsvp() {
  const { rsvpDeadline, contactInformation, closingMessage } = wedding;
  return (
    <section className="paper-section rsvp-section" aria-labelledby="rsvp-heading">
      <Reveal className="section-content">
        <h2 id="rsvp-heading">Will you celebrate<br />with us?</h2>
        <Rule small />
        <p className="reading-copy">{rsvpDeadline
          ? `Kindly reply by ${formatWeddingDate(rsvpDeadline, { dateStyle: "long" })}.`
          : "Kindly let us know at your earliest convenience."}</p>
        <RsvpForm />
        {contactInformation && <p className="reading-copy mt-5">{contactInformation}</p>}
        <div className="rsvp-closing">
          <Rule />
          <p className="reading-copy">{closingMessage}</p>
          <p className="script rsvp-signature">{coupleNames}</p>
        </div>
      </Reveal>
      <Flowers kind="lower-left" className="rsvp-flowers-left" />
      <Flowers kind="lower-right" className="rsvp-flowers-right" />
    </section>
  );
}
