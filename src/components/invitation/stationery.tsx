import type { CSSProperties } from "react";

export function Sprig({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 22" fill="none" className={className} aria-hidden="true">
      <path d="M4 16c12-1 20-5 28-10m28 10C48 15 40 11 32 6" stroke="currentColor" strokeWidth="1"/>
      <path d="M22 11C14 12 10 8 7 4c7-1 12 2 15 7Zm-6 3c-5 4-10 5-14 3 5-3 9-4 14-3Zm13-6c-6 0-8-3-9-7 5 1 8 3 9 7Zm13 3c8 1 12-3 15-7-7-1-12 2-15 7Zm6 3c5 4 10 5 14 3-5-3-9-4-14-3ZM35 8c6 0 8-3 9-7-5 1-8 3-9 7Z" fill="currentColor"/>
      <path d="M32 8c4 3 4 6 0 9-4-3-4-6 0-9Z" fill="currentColor"/>
    </svg>
  );
}

export function Rule({ small = false }: { small?: boolean }) {
  return (
    <div className={`botanical-rule${small ? " botanical-rule--small" : ""}`} aria-hidden="true">
      <span className="botanical-rule-sprig" />
    </div>
  );
}

export function Flowers({ kind, className }: {
  kind: "upper-left" | "upper-right" | "lower-left" | "lower-right" | "cascade" | "breath-arc" | "breath-branch";
  className: string;
}) {
  return (
    <div
      className={`flower-decoration ${className}`}
      style={{ "--flower": `url(/assets/flowers/anthurium/${kind}.webp)` } as CSSProperties}
      aria-hidden="true"
    />
  );
}
