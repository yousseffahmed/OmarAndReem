"use client";

import { Mail, RefreshCw, Sparkle } from "lucide-react";
import Image from "next/image";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { wedding, weddingNames } from "@/config/wedding";
import { useLanguage } from "@/i18n/language-provider";
import { keepsake } from "@/i18n/keepsake";
import type { Letter } from "@/lib/keepers/letter-data";
import { Flowers, Rule, Sprig } from "@/components/invitation/stationery";
import { EnvelopeArtwork, paperStyle } from "./envelope-artwork";
import { LetterReader, type EnvelopeSelection } from "./letter-reader";
import { WrittenLetter } from "./written-letter";
import "./letter-motion.css";

const pageSize = 12;
const scrollTo = (element: HTMLElement | null) => {
  element?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" });
};
const monogram = <Image src="/icons/or-monogram.svg" alt="" width={46} height={46} />;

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
  const [selection, setSelection] = useState<(EnvelopeSelection & { snapshot: Letter[] }) | null>(null);
  const selectionActive = useRef(false);
  const returning = useRef<EnvelopeSelection | null>(null);
  const [hints, setHints] = useState<string[]>([]);
  const surpriseActive = useRef(false);
  const [readAll, setReadAll] = useState(false);
  const [limit, setLimit] = useState(pageSize);
  const shelf = useRef<HTMLElement>(null);
  const cards = useRef<HTMLDivElement>(null);
  const allAnchor = useRef<number | null>(null);
  const animatedPages = useRef(new Set<string>());
  const restoreCollection = useRef(false);
  const collection = selection?.snapshot ?? letters;
  const count = collection?.length ?? 0;
  const shelfFailed = failed && !selection;
  const readCount = collection?.filter(letter => opened.has(letter.id)).length ?? 0;
  const visible = collection?.slice(0, limit) ?? [];

  const markRead = useCallback((id: string) => {
    setOpened(prior => prior.has(id) ? prior : new Set([...prior, id]));
  }, []);

  function open(letter: Letter, source: HTMLElement) {
    if (selectionActive.current || !letters?.some(item => item.id === letter.id)) return;
    selectionActive.current = true;
    setSelection({ letter, source, bounds: source.getBoundingClientRect(), scroll: window.scrollY, snapshot: letters });
  }

  function close() {
    if (!selection) return;
    returning.current = selection;
    selectionActive.current = false;
    setSelection(null);
  }

  useLayoutEffect(() => {
    if (selection || !returning.current) return;
    const { source, scroll } = returning.current;
    returning.current = null;
    if (Math.abs(window.scrollY - scroll) > 2) window.scrollTo({ top: scroll, behavior: "instant" });
    (source.isConnected ? source : shelf.current)?.focus({ preventScroll: true });
  }, [selection]);

  async function surprise(from: HTMLElement) {
    if (!letters?.length || selectionActive.current || surpriseActive.current) return;
    surpriseActive.current = true;
    const envelopes = Array.from(cards.current?.querySelectorAll<HTMLButtonElement>("[data-letter]") ?? []);
    const onscreen = envelopes.filter(button => {
      const box = button.getBoundingClientRect();
      return box.top < window.innerHeight - 20 && box.bottom > 60;
    });
    const fresh = letters.filter(item => !opened.has(item.id));
    const chosenPool = fresh.length ? fresh : letters;
    const withinView = chosenPool.filter(item => onscreen.some(button => button.dataset.letter === item.id));
    const pool = withinView.length ? withinView : chosenPool;
    const letter = pool[Math.floor(Math.random() * pool.length)];
    const selected = onscreen.find(button => button.dataset.letter === letter.id);
    const accents = onscreen.filter(button => button !== selected).slice(0, 2);
    setHints([selected, ...accents].flatMap(button => button?.dataset.letter ? [button.dataset.letter] : []));
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    const pulses = [selected, ...accents].flatMap(button => button?.getAnimations() ?? []);
    await Promise.allSettled(pulses.map(pulse => pulse.finished));
    surpriseActive.current = false;
    if (!from.isConnected) return;
    setHints([]);
    open(letter, selected ?? from);
  }

  function closeAll() {
    restoreCollection.current = true;
    setReadAll(false);
  }

  function openAll() {
    if (selectionActive.current || surpriseActive.current) return;
    allAnchor.current = window.scrollY;
    animatedPages.current.clear();
    setReadAll(true);
  }

  useLayoutEffect(() => {
    if (!readAll && restoreCollection.current) {
      restoreCollection.current = false;
      if (allAnchor.current !== null) window.scrollTo({ top: allAnchor.current, behavior: "instant" });
    }
    if (!readAll) return;
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting || entry.intersectionRatio <= 0) return;
        const element = entry.target as HTMLElement;
        const id = element.dataset.readingLetter;
        if (id) markRead(id);
        if (id && element.hasAttribute("data-page-intro") && !animatedPages.current.has(id) &&
            !matchMedia("(prefers-reduced-motion: reduce)").matches) {
          animatedPages.current.add(id);
          element.animate([{ opacity: .55, transform: "translateY(9px)" }, { opacity: 1, transform: "none" }],
            { duration: 350, easing: "ease-out" });
        }
        observer.unobserve(element);
      });
    });
    cards.current?.querySelectorAll("[data-reading-letter]").forEach(element => observer.observe(element));
    return () => observer.disconnect();
  }, [readAll, limit, letters, markRead]);

  return (
    <>
      <div className="keepsake-book-flow" inert={selection !== null}>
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
            <p className="keepsake-welcome-body">{copy.welcome}</p>
            <p className="keepsake-welcome-body">{copy.welcomeWish}</p>
            <p className="keepsake-welcome-last">{copy.writtenFor}</p>
            <button type="button" className="keepsake-button" onClick={() => scrollTo(shelf.current)}>
              <Mail aria-hidden="true" size={17} />{copy.discover}
            </button>
          </div>
        </section>
        <section ref={shelf} tabIndex={-1} className="keepsake-shelf" aria-labelledby="keepsake-collection">
          <div className="keepsake-shelf-title">
            <Sprig className="keepsake-sprig" />
            {collection && !shelfFailed && <p className="keepsake-count" aria-live="polite">{number.format(count)}</p>}
            <h2 id="keepsake-collection" className="script">{collection && !shelfFailed ? copy.count[new Intl.PluralRules(language).select(count)] : copy.collection}</h2>
            <button type="button" className="keepsake-link keepsake-refresh" disabled={loading} onClick={onRefresh}>
              <RefreshCw size={13} aria-hidden="true" />{copy.refresh}
            </button>
          </div>
          {loading && !selection && <p role="status" className="keepsake-load">{copy.refreshing}</p>}
          {failed && !selection && <p role="status" className="keepsake-load">{copy.unavailable}</p>}
          {collection && count === 0 && !loading && !failed && (
            <div className="keepsake-empty">
              <div className="keepsake-envelope" data-paper={1} aria-hidden="true"><EnvelopeArtwork /></div>
              <h3 className="script">{copy.empty}</h3>
              <p>{copy.emptyBody}</p>
            </div>
          )}
          {collection && count > 0 && (
            <>
              <div className="keepsake-actions">
                {!readAll && <button type="button" className="keepsake-button" onClick={event => void surprise(event.currentTarget)}>
                  <Sparkle size={17} aria-hidden="true" />{copy.surprise}
                </button>}
                <button type="button" className="keepsake-link" onClick={readAll ? closeAll : openAll}>{readAll ? copy.foldAll : copy.readAll}</button>
              </div>
              <p className="keepsake-progress" role="status">{copy.progress(number.format(readCount), number.format(count))}</p>
              <div className={readAll ? "keepsake-all" : "keepsake-grid"} ref={cards}>
                {visible.map((letter, index) => readAll ? (
                  <div key={letter.id} data-reading-letter={letter.id} data-page-intro={index < 2 || undefined}>
                    <WrittenLetter letter={letter} />
                  </div>
                ) : (
                  <button key={letter.id} type="button" className="keepsake-envelope" data-paper={paperStyle(letter.id)}
                    data-letter={letter.id} data-read={opened.has(letter.id) || undefined}
                    data-lifted={selection?.letter.id === letter.id || undefined}
                    data-hint={hints.includes(letter.id) || undefined} onClick={event => open(letter, event.currentTarget)}>
                    <EnvelopeArtwork letter={letter} from={copy.envelopeFrom} />
                  </button>
                ))}
              </div>
              {count > limit && <button type="button" className="keepsake-link keepsake-more" onClick={() => setLimit(limit + pageSize)}>{copy.loadMore}</button>}
              {readAll && <button type="button" className="keepsake-link keepsake-more keepsake-all-return" onClick={closeAll}>{copy.foldAll}</button>}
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
      </div>
      {selection && letters && <LetterReader selection={selection} letters={letters} markRead={markRead} onClose={close} />}
    </>
  );
}
