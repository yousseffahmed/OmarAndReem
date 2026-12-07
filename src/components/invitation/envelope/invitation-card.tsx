import { Rule } from "../stationery";

export function InvitationCard({ names, date, families }: { names: string; date: string; families: string }) {
  return (
    <div className="envelope-card-guide" data-envelope-layer="card-guide" aria-hidden="true">
      <div className="extracted-card" data-envelope-layer="card">
        <div className="card-floral card-floral--upper" />
        <div className="card-floral card-floral--lower" />
        <div className="card-lettering">
          <p>{families}</p>
          <p className="script card-names">{names}</p>
          <Rule small />
          <p>{date}</p>
        </div>
      </div>
    </div>
  );
}
