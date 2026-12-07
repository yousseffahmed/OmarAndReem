import { MapPin } from "lucide-react";
import { wedding } from "@/config/wedding";
import { Reveal } from "./reveal";
import { Flowers, Rule } from "./stationery";

export function Venue() {
  return (
    <section className="paper-section venue-section" aria-labelledby="venue-heading">
      <Flowers kind="cascade" className="venue-flowers" />
      <Reveal className="section-content">
        <h2 id="venue-heading">Where we meet</h2>
        <Rule small />
        <div className="venue-arch">
          <div className="venue-mark" aria-hidden="true">
            <MapPin size={116} strokeWidth={0.7} />
            <Flowers kind="breath-arc" className="venue-pin-sprigs" />
          </div>
          <h3>{wedding.venueName ?? "Venue to be announced"}</h3>
          {wedding.venueAddress && <p>{wedding.venueAddress}</p>}
          {wedding.mapsUrl && <a href={wedding.mapsUrl} target="_blank" rel="noreferrer" className="stationery-link stationery-link--filled">
            <MapPin size={17} aria-hidden="true" /> View on map
          </a>}
        </div>
        <Rule small />
        <p className="section-italic">We can’t wait to see you.</p>
      </Reveal>
    </section>
  );
}
