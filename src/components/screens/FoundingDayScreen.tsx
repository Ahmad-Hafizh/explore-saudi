import { useEffect, useRef, useState } from 'preact/hooks';
import { FOUNDING_DAY } from '../../data/foundingDay';
import { t } from '../../i18n/ui';
import { goToMap, goToQuiz, type Locale } from '../../stores/kioskStore';
import { SaduTapestryFrame } from '../ui/SaduTapestryFrame';

interface Props {
  locale: Locale;
}

export function FoundingDayScreen({ locale }: Props) {
  const ui = t(locale);
  const events = FOUNDING_DAY.events;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isScrolled, setIsScrolled] = useState(false);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const listRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const activeEvent = events[activeIndex] ?? events[0];

  // Center-of-screen scroll trigger: picks whichever timeline event is closest to vertical center
  useEffect(() => {
    const root = listRef.current;
    if (!root) return;

    const updateActiveFromCenter = () => {
      rafRef.current = null;
      const scrolled = root.scrollTop > 24;
      setIsScrolled((prev) => (prev === scrolled ? prev : scrolled));

      const rootRect = root.getBoundingClientRect();
      const targetY = rootRect.top + rootRect.height * 0.5;
      const atBottom = root.scrollTop + root.clientHeight >= root.scrollHeight - 6;

      let bestIdx = 0;
      if (atBottom) {
        bestIdx = events.length - 1;
      } else {
        let bestDist = Infinity;

        for (let i = 0; i < itemRefs.current.length; i++) {
          const el = itemRefs.current[i];
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          const centerY = rect.top + rect.height * 0.5;
          const dist = Math.abs(centerY - targetY);
          if (dist < bestDist) {
            bestDist = dist;
            bestIdx = i;
          }
        }
      }

      setActiveIndex((prev) => (prev === bestIdx ? prev : bestIdx));
    };

    const onScroll = () => {
      if (rafRef.current !== null) return;
      rafRef.current = window.requestAnimationFrame(updateActiveFromCenter);
    };

    root.addEventListener('scroll', onScroll, { passive: true });
    updateActiveFromCenter();

    return () => {
      root.removeEventListener('scroll', onScroll);
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  function scrollToEvent(idx: number) {
    setActiveIndex(idx);
    itemRefs.current[idx]?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });
  }

  return (
    <section class="kiosk-enter relative w-full h-full bg-canvas flex flex-col-reverse lg:flex-row items-stretch overflow-hidden">
      {/* Subtle Founding Day Top & Bottom Decorative Strips across the unified canvas */}
      <img
        src="/images/ui/icon-strip-top-burgundy.webp"
        alt=""
        aria-hidden="true"
        draggable={false}
        class="pointer-events-none select-none absolute top-2 inset-x-0 w-full h-[64px] xl:h-[88px] object-cover object-center opacity-50 z-0"
      />
      <img
        src="/images/ui/icon-strip-bottom-burgundy.webp"
        alt=""
        aria-hidden="true"
        draggable={false}
        class="pointer-events-none select-none absolute bottom-1 inset-x-0 w-full h-[72px] xl:h-[96px] object-cover object-center opacity-50 z-0"
      />

      {/* RIGHT COLUMN (Bottom on iPad Portrait <lg, Right on lg+): Pinned Year + Scrollable Title & Timeline */}
      <div class="relative z-10 w-full lg:w-[54%] flex-1 lg:h-full min-w-0 min-h-0">
        {/* Pinned Active Year Counter on the Right (appears only once scrolled) */}
        <div
          class={`pointer-events-none absolute top-0 inset-x-0 z-20 pr-18 md:pr-22 xl:pr-28 pl-6 md:pl-10 xl:pl-14 pt-4 lg:pt-7 pb-8 flex items-baseline gap-3 transition-all duration-300 ease-out ${
            isScrolled ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
          }`}
          style={{
            background:
              'linear-gradient(to bottom, #FEF9E6 0%, #FEF9E6 62%, rgba(254, 249, 230, 0) 100%)',
          }}
        >
          <span
            class="text-burgundy font-bold leading-none transition-all duration-300"
            style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 3.6vw, 4.2rem)' }}
          >
            {activeEvent.hijriYear}
          </span>
          <span class="text-base lg:text-lg xl:text-xl text-dark/70 font-bold">
            {activeEvent.year}
          </span>
        </div>

        {/* Floating Up / Down Buttons on the Very Right, Vertically Centered */}
        <div class="absolute right-3 lg:right-4 xl:right-6 top-1/2 -translate-y-1/2 z-30 flex flex-col items-center gap-2.5 lg:gap-3">
          <button
            type="button"
            aria-label="المحطة السابقة"
            disabled={activeIndex === 0}
            onClick={() => scrollToEvent(Math.max(0, activeIndex - 1))}
            class="kiosk-press w-11 h-11 lg:w-12 lg:h-12 xl:w-[56px] xl:h-[56px] rounded-full bg-elevated border-2 border-burgundy/40 text-burgundy flex items-center justify-center cursor-pointer shadow-[0_6px_16px_rgba(91,53,8,0.14)] disabled:opacity-30 disabled:cursor-default"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M18 15l-6-6-6 6" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="المحطة التالية"
            disabled={activeIndex === events.length - 1}
            onClick={() => scrollToEvent(Math.min(events.length - 1, activeIndex + 1))}
            class="kiosk-press w-11 h-11 lg:w-12 lg:h-12 xl:w-[56px] xl:h-[56px] rounded-full bg-burgundy text-ink-inverse flex items-center justify-center cursor-pointer shadow-[0_6px_18px_rgba(120,13,57,0.26)] disabled:opacity-30 disabled:cursor-default"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </div>

        {/* Scrollable Title + Fade-to-Clear Vertical Timeline (No Scrollbar) */}
        <div
          ref={listRef}
          class="no-scrollbar w-full h-full overflow-y-auto pr-18 md:pr-22 xl:pr-28 pl-6 md:pl-10 xl:pl-14 pt-8 lg:pt-12 xl:pt-16 pb-[136px] xl:pb-[148px] scroll-smooth"
        >
          {/* Scrollable Big Title */}
          <header class="mb-14 lg:mb-20 xl:mb-28 pt-1">
            <h1
              class="text-burgundy font-bold leading-[1.02]"
              style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.4rem, 4.6vw, 5.4rem)' }}
            >
              {FOUNDING_DAY.title}
            </h1>
          </header>

          {/* Open Typography Timeline (No Cards; uniform rail ends cleanly at final node) */}
          <div class="relative pr-10 flex flex-col gap-12">
            {events.map((ev, idx) => {
              const isActive = idx === activeIndex;
              const isLast = idx === events.length - 1;
              return (
                <div key={ev.id} class="relative">
                  {/* Uniform vertical rail segment to next node (omitted on final stop) */}
                  {!isLast && (
                    <span
                      aria-hidden="true"
                      class="pointer-events-none absolute top-7 -bottom-[72px] -right-[29px] w-[2px] bg-burgundy/30"
                    />
                  )}

                  {/* Timeline Node Dot */}
                  <span
                    aria-hidden="true"
                    class={`pointer-events-none absolute top-5 -right-[36px] z-10 w-[16px] h-[16px] rounded-full border-[3px] transition-all duration-300 ${
                      isActive
                        ? 'bg-burgundy border-gold scale-125 shadow-[0_0_0_5px_rgba(120,13,57,0.14)]'
                        : 'bg-canvas border-burgundy/40 scale-100'
                    }`}
                  />

                  <button
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    type="button"
                    onClick={() => scrollToEvent(idx)}
                    class={`w-full text-right py-3 cursor-pointer transition-opacity duration-300 ease-out ${
                      isActive ? 'opacity-100' : 'opacity-25 hover:opacity-55'
                    }`}
                  >
                    <div class="flex items-baseline gap-2.5 mb-2">
                      <span class="text-burgundy font-bold text-xl lg:text-2xl">
                        {ev.hijriYear}
                      </span>
                      <span class="text-sm lg:text-base text-ink-muted font-bold">
                        {ev.year}
                      </span>
                    </div>

                    <h2 class="text-2xl lg:text-3xl font-bold text-ink leading-snug mb-2.5">
                      {ev.title}
                    </h2>
                    <p class="text-lg lg:text-xl text-ink-muted leading-[1.85] max-w-[54ch]">
                      {ev.body}
                    </p>
                  </button>
                </div>
              );
            })}
          </div>

          {/* End-of-Timeline Quiz CTA: evenly spaced between final milestone and bottom map button */}
          <div class="pr-10 pt-14 flex items-center justify-start">
            <button
              type="button"
              onClick={goToQuiz}
              class="kiosk-press min-h-[66px] rounded-full bg-burgundy text-ink-inverse font-bold text-2xl leading-none px-10 flex items-center justify-center cursor-pointer shadow-[0_10px_28px_rgba(120,13,57,0.24)]"
            >
              {ui.foundingQuizBtn}
            </button>
          </div>
        </div>

        {/* Bottom-Right Pinned Back-to-Map Secondary Pill (aligned to timeline text axis) */}
        <div
          class="pointer-events-none absolute bottom-0 inset-x-0 z-20 pr-18 md:pr-22 xl:pr-28 pl-6 md:pl-10 xl:pl-14 pt-10 pb-6 xl:pb-8"
          style={{
            background:
              'linear-gradient(to top, #FEF9E6 0%, #FEF9E6 62%, rgba(254, 249, 230, 0) 100%)',
          }}
        >
          <div class="pr-10 flex items-center justify-start">
            <button
              type="button"
              onClick={goToMap}
              class="pointer-events-auto kiosk-press min-h-[54px] xl:min-h-[60px] rounded-full bg-elevated text-ink border-2 border-dark/75 font-bold text-lg xl:text-xl leading-none px-7 xl:px-8 flex items-center justify-center gap-2.5 cursor-pointer shadow-[0_4px_14px_rgba(91,53,8,0.10)]"
            >
              <span>{ui.backToMap}</span>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true" class="shrink-0">
                <path d="M19 12H5M11 6l-6 6 6 6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* LEFT COLUMN (Top Banner on iPad Portrait <lg, Left Showcase on lg+): Unified Canvas + Centered Archival Photo */}
      <aside class="relative z-10 w-full h-[38vh] lg:w-[46%] lg:h-full flex flex-col justify-center px-6 md:px-10 lg:px-8 xl:px-14 pt-6 pb-2 lg:py-8 xl:py-10 shrink-0">
        {/* Centered Archival Photo Frame: Woven Sadu Tapestry Border + Stacked GPU Crossfade */}
        <div class="w-full h-full flex items-center justify-center min-h-0">
          <SaduTapestryFrame class="w-full h-full max-w-[640px] lg:max-w-none max-h-[34vh] lg:max-h-[76vh] xl:max-h-[680px]">
            {events.map((ev, idx) => {
              const isCurrent = idx === activeIndex;
              return (
                <div
                  key={ev.id}
                  aria-hidden={!isCurrent}
                  class={`absolute inset-0 transition-all duration-500 ease-in-out will-change-[opacity,transform] ${
                    isCurrent
                      ? 'opacity-100 scale-100 z-10'
                      : 'opacity-0 scale-[1.02] z-0 pointer-events-none'
                  }`}
                >
                  {ev.image ? (
                    <img
                      src={ev.image}
                      alt={ev.imageCaption ?? ev.title}
                      decoding="async"
                      class="w-full h-full object-cover block"
                      style={
                        ev.imagePosition
                          ? { objectPosition: ev.imagePosition }
                          : undefined
                      }
                    />
                  ) : (
                    <div class="w-full h-full flex flex-col items-center justify-center p-10 text-center gap-4">
                      <span class="text-gold/60 text-6xl font-bold">{ev.hijriYear}</span>
                    </div>
                  )}

                  {ev.imageCaption && (
                    <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2B0414]/90 via-[#2B0414]/45 to-transparent px-7 pt-14 pb-6">
                      <p class="text-lg lg:text-xl font-bold text-[#F5EAD8] leading-snug">
                        {ev.imageCaption}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </SaduTapestryFrame>
        </div>
      </aside>
    </section>
  );
}
