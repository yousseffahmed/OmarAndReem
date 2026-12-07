import { wedding } from "@/config/wedding";
import { Reveal } from "./reveal";
import { Flowers, Rule } from "./stationery";

export function GuestNotes() {
  return (
    <section className="paper-section notes-section" aria-labelledby="notes-heading">
      <Flowers kind="breath-branch" className="notes-sprigs" />
      <Reveal className="section-content">
        <h2 id="notes-heading">With love,<br />to our dear guests</h2>
        <Rule />
        <ul className="guest-notes">
          {wedding.guestNotes.map((note) => <li key={note}><p>{note}</p></li>)}
        </ul>
      </Reveal>
    </section>
  );
}
