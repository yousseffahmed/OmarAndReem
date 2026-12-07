import { ConciergeBell, DoorOpen, GlassWater, Music2 } from "lucide-react";
import { wedding } from "@/config/wedding";
import { Reveal } from "./reveal";
import { Flowers, Rule } from "./stationery";

const eventIcons = { arrival: GlassWater, entrance: DoorOpen, celebration: Music2, dinner: ConciergeBell };

export function Schedule() {
  return (
    <section className="paper-section schedule-section" aria-labelledby="schedule-heading">
      <Flowers kind="breath-branch" className="schedule-sprigs" />
      <Reveal className="section-content">
        <h2 id="schedule-heading">Order of the evening</h2>
        <Rule />
        <ol className="timeline">
          {wedding.schedule.map(({ time, label, icon }) => {
            const Icon = eventIcons[icon];
            return (
              <li key={`${time}-${label}`}>
                <div className="timeline-detail"><strong>{time}</strong><span>{label}</span></div>
                <span className="timeline-pearl" aria-hidden="true" />
                <Icon className="timeline-icon" size={42} strokeWidth={1.15} aria-hidden="true" />
              </li>
            );
          })}
        </ol>
      </Reveal>
    </section>
  );
}
