import { Rule } from "../stationery";

export function EnvelopeFlap({ names, date }: { names: string; date: string }) {
  return (
    <div className="envelope-hinge" data-envelope-layer="hinge" aria-hidden="true">
      <div className="envelope-flap" data-envelope-layer="flap">
        <div className="envelope-flap-face envelope-flap-face--front">
          <div className="envelope-lettering">
            <p className="script envelope-names">{names}</p>
            <Rule small />
            <p className="envelope-date">{date}</p>
          </div>
        </div>
        <div className="envelope-flap-face envelope-flap-face--back" />
      </div>
    </div>
  );
}
