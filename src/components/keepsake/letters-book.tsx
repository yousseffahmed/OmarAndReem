"use client";

import { Heart, Mail, RefreshCw, Sparkle } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { wedding, weddingNames } from "@/config/wedding";
import { useLanguage } from "@/i18n/language-provider";
import { keepsake } from "@/i18n/keepsake";
import type { Letter } from "@/lib/keepers/letter-data";
import { Flowers, Rule, Sprig } from "@/components/invitation/stationery";

const pageSize = 12;
const paperStyle = (id: string) => id.charCodeAt(0) % 4;
const scrollTo = (element: HTMLElement | null) => {
  element?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" });
};
const monogram = <Image src="/icons/or-monogram.svg" alt="" width={46} height={46} />;

function WrittenLetter({ letter }: { letter: Letter }) {
  const { language } = useLanguage();
  const copy = keepsake[language];
  const date = letter.sentAt ? new Intl.DateTimeFormat(language, {
    dateStyle: "long", timeZone: wedding.weddingTimezone, numberingSystem: language === "ar" ? "arab" : "latn",
  }).format(new Date(letter.sentAt)) : null;
  return (
    <article className="keepsake-letter-sheet" data-paper={paperStyle(letter.id)}>
      <Sprig className="keepsake-letter-sprig" />
      <p className="keepsake-eyebrow">{copy.envelopeFrom}</p>
      <h3 dir="auto">{letter.from}</h3>
      <p className="keepsake-handwriting" dir="auto">{letter.message}</p>
      <div className="keepsake-letter-footer">
        <Heart aria-hidden="true" size={14} />
        {date && <time dateTime={letter.sentAt ?? undefined}>{date}</time>}
      </div>
    </article>
  );
}

export function LettersBook({ letters, failed, loading, preview, onRefresh, onLock, onBack }: {
  letters: Letter[] | null;
  failed: boolean;
  loading: boolean;
  preview: boolean;
  onRefresh: () => void;
  onLock: () => void;
  onBack: () => void;
}) {
  const { language, t } = useLanguage();
  const copy = keepsake[language];
  const number = new Intl.NumberFormat(language, { numberingSystem: language === "ar" ? "arab" : "latn" });
  const [opened, setOpened] = useState<Set<string>>(() => new Set());
  const [reading, setReading] = useState<string | null>(null);
  const [readAll, setReadAll] = useState(false);
  const [limit, setLimit] = useState(pageSize);
  const shelf = useRef<HTMLElement>(null);
  const reader = useRef<HTMLElement>(null);
  const cards = useRef<HTMLDivElement>(null);
  const origin = useRef<HTMLElement | null>(null);
  const count = letters?.length ?? 0;
  const active = letters?.findIndex(letter => letter.id === reading) ?? -1;
  const current = letters?.[active];
  const readCount = letters?.filter(letter => opened.has(letter.id)).length ?? 0;
  const visible = letters?.slice(0, limit) ?? [];

  function markRead(ids: string[]) {
    setOpened(prior => new Set([...prior, ...ids]));
  }

  function open(letter: Letter, from?: HTMLElement) {
    if (from) origin.current = from;
    setReadAll(false);
    setReading(letter.id);
    markRead([letter.id]);
    requestAnimationFrame(() => {
      reader.current?.focus({ preventScroll: true });
      scrollTo(reader.current);
    });
  }

  function close() {
    setReading(null);
    origin.current?.focus({ preventScroll: true });
    scrollTo(origin.current ?? cards.current);
  }

  function surprise(from: HTMLElement) {
    if (!letters?.length) return;
    const fresh = letters.filter(letter => !opened.has(letter.id));
    const pool = fresh.length ? fresh : letters.filter(letter => letter.id !== reading);
    const letter = pool[Math.floor(Math.random() * pool.length)] ?? letters[0];
    open(letter, from);
  }

  function toggleAll() {
    if (readAll) {
      setReadAll(false);
      return;
    }
    setReading(null);
    setReadAll(true);
    markRead(visible.map(letter => letter.id));
  }

  return (
    <>
      {preview && <p className="keepsake-preview" role="note">{copy.preview}</p>}
      <section className="keepsake-welcome" aria-labelledby="keepsake-title">
        <Flowers kind="upper-right" className="keepsake-flowers-top" />
        <Flowers kind="lower-left" className="keepsake-flowers-bottom" />
        <div className="keepsake-welcome-content">
          <div className="keepsake-monogram" aria-hidden="true">{monogram}</div>
          <h1 id="keepsake-title" className="keepsake-eyebrow">{copy.title}</h1>
          <p className="keepsake-for-you">{copy.forYou}</p>
          <p className="script keepsake-names">{weddingNames(language)}</p>
          <h2 className="script keepsake-loved">{copy.loved}</h2>
          <Rule small />
          <p>{copy.welcome}</p>
          <p>{copy.welcomeWish}</p>
          <p className="keepsake-welcome-last">{copy.writtenFor}</p>
          <button type="button" className="keepsake-button" onClick={() => scrollTo(shelf.current)}>
            <Mail aria-hidden="true" size={17} />{copy.discover}
          </button>
        </div>
      </section>
      <section ref={shelf} className="keepsake-shelf" aria-labelledby="keepsake-collection">
        <div className="keepsake-shelf-title">
          <Sprig className="keepsake-sprig" />
          {letters && !failed && <p className="keepsake-count" aria-live="polite">{number.format(count)}</p>}
          <h2 id="keepsake-collection" className="script">{letters && !failed ? copy.count[new Intl.PluralRules(language).select(count)] : copy.collection}</h2>
          <button type="button" className="keepsake-link keepsake-refresh" disabled={loading} onClick={onRefresh}>
            <RefreshCw size={13} aria-hidden="true" />{copy.refresh}
          </button>
        </div>
        {loading && <p role="status" className="keepsake-load">{copy.refreshing}</p>}
        {failed && <p role="status" className="keepsake-load">{copy.unavailable}</p>}
        {letters && count === 0 && !loading && !failed && (
          <div className="keepsake-empty">
            <div className="keepsake-envelope" data-paper={1} aria-hidden="true"><span className="keepsake-seal"><Heart size={14} /></span></div>
            <h3 className="script">{copy.empty}</h3>
            <p>{copy.emptyBody}</p>
          </div>
        )}
        {letters && count > 0 && (
          <>
            <div className="keepsake-actions">
              <button type="button" className="keepsake-button" onClick={event => surprise(event.currentTarget)}>
                <Sparkle size={17} aria-hidden="true" />{copy.surprise}
              </button>
              <button type="button" className="keepsake-link" onClick={toggleAll}>{readAll ? copy.foldAll : copy.readAll}</button>
            </div>
            <p className="keepsake-progress" role="status">{copy.progress(number.format(readCount), number.format(count))}</p>
            <section className="keepsake-reader" ref={reader} tabIndex={-1} hidden={!current} aria-label={current?.from}>
              {current && (
                <>
                  <div className="keepsake-unfold" key={current.id}>
                    <WrittenLetter letter={current} />
                    <div className="keepsake-unfold-cover" aria-hidden="true">
                      <span className="keepsake-seal"><Heart size={14} /></span>
                    </div>
                  </div>
                  <div className="keepsake-reader-nav">
                    <button type="button" className="keepsake-link" disabled={active <= 0} onClick={() => open(letters[active - 1])}>{copy.previous}</button>
                    <button type="button" className="keepsake-link" onClick={close}>{copy.close}</button>
                    <button type="button" className="keepsake-link" disabled={active >= count - 1} onClick={() => open(letters[active + 1])}>{copy.next}</button>
                  </div>
                </>
              )}
            </section>
            <div className={readAll ? "keepsake-all" : "keepsake-grid"} ref={cards}>
              {visible.map(letter => readAll ? <WrittenLetter key={letter.id} letter={letter} /> : (
                <button key={letter.id} type="button" className="keepsake-envelope" data-paper={paperStyle(letter.id)}
                  data-read={opened.has(letter.id) || undefined} onClick={event => open(letter, event.currentTarget)}>
                  <span className="keepsake-envelope-from">{copy.envelopeFrom}</span>
                  <bdi>{letter.from}</bdi>
                  <span className="keepsake-seal" aria-hidden="true"><Heart size={13} /></span>
                </button>
              ))}
            </div>
            {count > limit && <button type="button" className="keepsake-link keepsake-more" onClick={() => {
              setLimit(limit + pageSize);
              if (readAll) markRead(letters.slice(limit, limit + pageSize).map(letter => letter.id));
            }}>{copy.loadMore}</button>}
          </>
        )}
      </section>
      <section className="keepsake-closing">
        <Flowers kind="lower-right" className="keepsake-closing-flowers" />
        <Rule />
        <h2 className="script">{copy.goodbye}</h2>
        <p>{copy.goodbyeBody}</p>
        <p>{copy.toast}</p>
        <p className="script keepsake-names">{weddingNames(language)}</p>
        <time className="keepsake-keepsake-date" dateTime={wedding.weddingDate ?? undefined}>22.01.2027</time>
      </section>
      <div className="keepsake-actions keepsake-farewell">
        <button className="keepsake-link" type="button" onClick={onBack}>{preview ? copy.testerReturn : t.backToInvitation}</button>
        {!preview && <button className="keepsake-link" type="button" onClick={onLock}>{copy.lock}</button>}
      </div>
    </>
  );
}
