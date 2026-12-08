import { Heart } from "lucide-react";
import type { Letter } from "@/lib/keepers/letter-data";

export const paperStyle = (id: string) => id.charCodeAt(0) % 4;

export function EnvelopeArtwork({ letter, from, flight = false }: {
  letter?: Letter;
  from?: string;
  flight?: boolean;
}) {
  return (
    <span className="keepsake-envelope-art" aria-hidden={flight || !letter || undefined}>
      <span className="envelope-back-paper" />
      <span className="envelope-lining" />
      {flight && <span className="envelope-extraction-mask"><span className="envelope-extract"><i /><i /><i /></span></span>}
      <span className="envelope-pocket-paper">
        <i /><i />
      </span>
      <span className="envelope-hinge"><i /><i /></span>
      {letter && <span className="envelope-address">
        <span className="keepsake-envelope-from">{from}</span>
        <bdi>{letter.from}</bdi>
      </span>}
      <span className="keepsake-seal" aria-hidden="true"><Heart size={13} /></span>
    </span>
  );
}
