import { useEffect, useRef, useState } from 'preact/hooks';
import { REGION_META, useRegionContent, type MediaImage } from '../../data/regions/index';
import { t } from '../../i18n/ui';
import { switchTab, type Locale, type RegionTab } from '../../stores/kioskStore';
import { RegionRail } from '../ui/RegionRail';

interface Props {
  locale: Locale;
  regionId: string;
  activeTab: RegionTab;
}

const SECTION_IDS: RegionTab[] = ['history', 'present', 'cities', 'culture', 'tourism'];

/**
 * Adaptive media layout:
 * - 1 image  → clean single 16:10 photo
 * - 2 images → balanced 2-column side-by-side pair
 * - 3 images → 1-large + 2-small editorial bento
 * - 4+       → crisp 2×2 grid
 */
function EditorialMediaGrid({ images, eager = false }: { images: MediaImage[]; eager?: boolean }) {
  if (images.length === 0) return null;

  if (images.length === 1) {
    return (
      <div class="w-full aspect-[16/10] rounded-2xl overflow-hidden border border-gold/35 bg-burgundy-velvet">
        <img
          src={images[0].src}
          alt={images[0].alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          style={images[0].position ? { objectPosition: images[0].position } : undefined}
          class="w-full h-full object-cover block"
        />
      </div>
    );
  }

  if (images.length === 2) {
    return (
      <div class="grid grid-cols-2 gap-4">
        {images.map((img, i) => (
          <div
            key={i}
            class="w-full aspect-[4/3] rounded-2xl overflow-hidden border border-gold/35 bg-burgundy-velvet"
          >
            <img
              src={img.src}
              alt={img.alt}
              loading={eager && i === 0 ? 'eager' : 'lazy'}
              decoding="async"
              style={img.position ? { objectPosition: img.position } : undefined}
              class="w-full h-full object-cover block"
            />
          </div>
        ))}
      </div>
    );
  }

  if (images.length === 3) {
    return (
      <div class="flex flex-col gap-4">
        <div class="w-full aspect-[16/9] rounded-2xl overflow-hidden border border-gold/35 bg-burgundy-velvet">
          <img
            src={images[0].src}
            alt={images[0].alt}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            class="w-full h-full object-cover block"
          />
        </div>
        <div class="grid grid-cols-2 gap-4">
          {images.slice(1, 3).map((img, i) => (
            <div
              key={i}
              class="w-full aspect-[16/10] rounded-xl overflow-hidden border border-gold/35 bg-burgundy-velvet"
            >
              <img
                src={img.src}
                alt={img.alt}
                loading="lazy"
                decoding="async"
                class="w-full h-full object-cover block"
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div class="grid grid-cols-2 gap-4">
      {images.slice(0, 4).map((img, i) => (
        <div
          key={i}
          class="w-full aspect-[16/10] rounded-xl overflow-hidden border border-gold/35 bg-burgundy-velvet"
        >
          <img
            src={img.src}
            alt={img.alt}
            loading="lazy"
            decoding="async"
            class="w-full h-full object-cover block"
          />
        </div>
      ))}
    </div>
  );
}

function SectionHeader({
  title,
  badge,
}: {
  title: string;
  badge?: string;
}) {
  return (
    <header class="flex flex-col gap-2">
      <h1
        class="text-ink-inverse font-bold leading-tight"
        style={{ fontSize: 'clamp(2.4rem, 3.6vw, 3.8rem)' }}
      >
        {title}
      </h1>
      {badge && (
        <span class="text-gold/90 font-bold text-xl lg:text-2xl mt-1">
          {badge}
        </span>
      )}
    </header>
  );
}

export function RegionDetailScreen({ locale, regionId, activeTab }: Props) {
  const ui = t(locale);
  const meta = REGION_META[regionId] ?? REGION_META.SA01;
  const content = useRegionContent(regionId);

  const scrollRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Record<RegionTab, HTMLElement | null>>({
    history: null,
    present: null,
    cities: null,
    culture: null,
    tourism: null,
  });
  const isProgrammaticScrollRef = useRef(false);

  // Reset scroll to top when switching regions
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
    switchTab('history');
  }, [regionId]);

  // Scroll-spy: highlight the visible section's 3D icon in the sticky right rail
  useEffect(() => {
    const root = scrollRef.current;
    if (!root || !content) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (isProgrammaticScrollRef.current) return;
        let best: { tab: RegionTab; ratio: number } | null = null;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const tab = entry.target.getAttribute('data-section') as RegionTab | null;
          if (tab && (!best || entry.intersectionRatio > best.ratio)) {
            best = { tab, ratio: entry.intersectionRatio };
          }
        }
        if (best) {
          switchTab(best.tab);
        }
      },
      {
        root,
        rootMargin: '-18% 0px -48% 0px',
        threshold: [0.1, 0.25, 0.5],
      },
    );

    for (const tab of SECTION_IDS) {
      const node = sectionRefs.current[tab];
      if (node) observer.observe(node);
    }

    return () => observer.disconnect();
  }, [content, regionId]);

  const [canScrollUp, setCanScrollUp] = useState(false);
  const [canScrollDown, setCanScrollDown] = useState(true);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const updateScrollState = () => {
      setCanScrollUp(el.scrollTop > 24);
      setCanScrollDown(el.scrollTop + el.clientHeight < el.scrollHeight - 24);
    };

    updateScrollState();
    el.addEventListener('scroll', updateScrollState, { passive: true });
    const ro = new ResizeObserver(updateScrollState);
    ro.observe(el);

    return () => {
      el.removeEventListener('scroll', updateScrollState);
      ro.disconnect();
    };
  }, [content, regionId]);

  function handleScrollStep(direction: -1 | 1) {
    const el = scrollRef.current;
    if (!el) return;
    const step = Math.round(el.clientHeight * 0.65);
    el.scrollBy({ top: direction * step, behavior: 'smooth' });
  }

  function handleSelectTab(tab: RegionTab) {
    switchTab(tab);
    const target = sectionRefs.current[tab];
    if (target) {
      isProgrammaticScrollRef.current = true;
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.setTimeout(() => {
        isProgrammaticScrollRef.current = false;
      }, 650);
    }
  }

  const historyBlocks = content?.history.blocks ?? [];
  const historyStamps = content?.history.stamps ?? [];
  const presentBlocks = content?.present.blocks ?? [];
  const presentStamps = content?.present.stamps ?? [];
  const citiesList = content?.cities ?? [];
  const cultureBlocks = content?.culture.blocks ?? [];
  const cultureStamps = content?.culture.stamps ?? [];
  const tourismPlaces = (content?.tourism ?? []).slice(0, 6);

  return (
    <section class="kiosk-enter w-full h-full bg-burgundy flex flex-col lg:flex-row items-stretch overflow-hidden">
      {/* Far-Right Sticky Burgundy 3D-Icon Sidebar (Top Nav on iPad Portrait <lg) */}
      <RegionRail
        locale={locale}
        regionId={regionId}
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
      />

      {/* Left Continuous Editorial One-Pager Scroll Canvas + Right-Middle Up/Down Controls */}
      <div class="relative flex-1 h-full min-w-0 min-h-0">
        {/* Pinned Up / Down Scroll Controls on Right-Middle of Story Pane */}
        <div class="absolute right-3 lg:right-4 xl:right-5 top-1/2 -translate-y-1/2 z-20 flex flex-col items-center gap-2.5 lg:gap-3">
          <button
            type="button"
            aria-label="التمرير لأعلى"
            disabled={!canScrollUp}
            onClick={() => handleScrollStep(-1)}
            class="kiosk-press w-11 h-11 lg:w-12 lg:h-12 xl:w-[54px] xl:h-[54px] rounded-full bg-burgundy-deep/90 border-2 border-gold/50 text-gold flex items-center justify-center cursor-pointer shadow-[0_8px_22px_rgba(35,3,16,0.35)] disabled:opacity-25 disabled:cursor-default"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M18 15l-6-6-6 6" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="التمرير لأسفل"
            disabled={!canScrollDown}
            onClick={() => handleScrollStep(1)}
            class="kiosk-press w-11 h-11 lg:w-12 lg:h-12 xl:w-[54px] xl:h-[54px] rounded-full bg-gold text-burgundy flex items-center justify-center cursor-pointer shadow-[0_8px_22px_rgba(35,3,16,0.35)] disabled:opacity-25 disabled:cursor-default"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </div>

        <main
          ref={scrollRef}
          class="burgundy-scroll w-full h-full overflow-y-auto scroll-smooth bg-burgundy"
        >
          {/* Subtle Ivory Founding Day Top Icon Strip */}
          <img
            src="/images/ui/icon-strip-top-ivory.webp"
            alt=""
            aria-hidden="true"
            draggable={false}
            class="pointer-events-none select-none w-full h-[64px] md:h-[80px] xl:h-[112px] object-cover object-center block"
          />

          <div class="max-w-[1440px] mx-auto pr-16 md:pr-20 xl:pr-24 pl-6 md:pl-10 xl:pl-16 pt-4 xl:pt-6 pb-14 xl:pb-16 flex flex-col gap-14 xl:gap-20">
          {!content ? (
            <div class="py-24 text-center text-ink-inverse/75 text-2xl font-bold">
              جاري تحميل محتوى {meta.name}...
            </div>
          ) : (
            <>
              {/* ══════════════ 01 · HISTORY ══════════════ */}
              <article
                ref={(el) => {
                  sectionRefs.current.history = el;
                }}
                data-section="history"
                class="scroll-mt-8 flex flex-col gap-12"
              >
                <SectionHeader
                  title={ui.tabHeadings.history(meta.name)}
                  badge={meta.joinedYear}
                />

                {/* Adaptive alternating rows: 1 photo by default, automatic bento whenever block.images has 2+ photos */}
                {historyBlocks.map((block, idx) => {
                  const fallback = historyStamps[idx] ?? historyStamps[0];
                  const media: MediaImage[] =
                    block.images && block.images.length > 0
                      ? block.images
                      : fallback
                        ? [{ src: fallback.src, alt: fallback.alt }]
                        : [];
                  const isReversed = idx % 2 === 1;
                  return (
                    <div
                      key={idx}
                      class="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-center"
                    >
                      <div class={`flex flex-col gap-4 ${isReversed ? 'lg:order-2' : ''}`}>
                        <h2 class="text-2xl lg:text-3xl font-bold text-gold leading-snug">
                          {block.heading}
                        </h2>
                        <p class="text-xl lg:text-2xl text-[#F5EAD8] leading-[1.8]">
                          {block.body}
                        </p>
                      </div>
                      {media.length > 0 && (
                        <div class={isReversed ? 'lg:order-1' : ''}>
                          <EditorialMediaGrid images={media} eager={idx === 0} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </article>

              <hr class="border-t border-gold/25" />

              {/* ══════════════ 02 · PRESENT ══════════════ */}
              <article
                ref={(el) => {
                  sectionRefs.current.present = el;
                }}
                data-section="present"
                class="scroll-mt-8 flex flex-col gap-12"
              >
                <SectionHeader title={ui.tabHeadings.present(meta.name)} />

                {presentBlocks.map((block, idx) => {
                  const fallback = presentStamps[idx] ?? presentStamps[0];
                  const media: MediaImage[] =
                    block.images && block.images.length > 0
                      ? block.images
                      : fallback
                        ? [{ src: fallback.src, alt: fallback.alt }]
                        : [];
                  const isReversed = idx % 2 === 1;
                  return (
                    <div
                      key={idx}
                      class="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-center"
                    >
                      <div class={`flex flex-col gap-4 ${isReversed ? 'lg:order-2' : ''}`}>
                        <h2 class="text-2xl lg:text-3xl font-bold text-gold leading-snug">
                          {block.heading}
                        </h2>
                        <p class="text-xl lg:text-2xl text-[#F5EAD8] leading-[1.8]">
                          {block.body}
                        </p>
                      </div>
                      {media.length > 0 && (
                        <div class={isReversed ? 'lg:order-1' : ''}>
                          <EditorialMediaGrid images={media} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </article>

              <hr class="border-t border-gold/25" />

              {/* ══════════════ 03 · CITIES ══════════════ */}
              <article
                ref={(el) => {
                  sectionRefs.current.cities = el;
                }}
                data-section="cities"
                class="scroll-mt-8 flex flex-col gap-10"
              >
                <SectionHeader title={ui.tabHeadings.cities(meta.name)} />

                <ol class="grid grid-cols-1 md:grid-cols-2 gap-x-12">
                  {citiesList.map((city, idx) => {
                    const arabicNum = String(idx + 1)
                      .padStart(2, '0')
                      .replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
                    return (
                      <li
                        key={idx}
                        class="border-b border-gold/25 py-6 flex items-baseline gap-5"
                      >
                        <span
                          class="text-gold/55 font-bold text-xl lg:text-2xl shrink-0 tabular-nums"
                          aria-hidden="true"
                        >
                          {arabicNum}
                        </span>
                        <div class="flex flex-col gap-1.5 min-w-0">
                          <h3 class="text-2xl lg:text-3xl font-bold text-gold leading-snug">
                            {city.name}
                          </h3>
                          <p class="text-lg lg:text-xl text-[#F5EAD8]/90 leading-relaxed">
                            {city.subtitle}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </article>

              <hr class="border-t border-gold/25" />

              {/* ══════════════ 04 · CULTURE ══════════════ */}
              <article
                ref={(el) => {
                  sectionRefs.current.culture = el;
                }}
                data-section="culture"
                class="scroll-mt-8 flex flex-col gap-10"
              >
                <SectionHeader title={ui.tabHeadings.culture(meta.name)} />

                <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {cultureBlocks.map((block, idx) => {
                    const photo = cultureStamps[idx] ?? cultureStamps[0];
                    return (
                      <div
                        key={idx}
                        class="bg-burgundy-deep border border-gold/30 rounded-2xl overflow-hidden flex flex-col"
                      >
                        {photo && (
                          <div class="w-full aspect-[16/10] bg-burgundy-velvet overflow-hidden">
                            <img
                              src={photo.src}
                              alt={photo.alt}
                              loading="lazy"
                              decoding="async"
                              class="w-full h-full object-cover block"
                            />
                          </div>
                        )}
                        <div class="p-6 flex flex-col gap-2.5 flex-1">
                          <h3 class="text-xl lg:text-2xl font-bold text-gold leading-snug">
                            {block.heading}
                          </h3>
                          <p class="text-base lg:text-lg text-[#F5EAD8] leading-relaxed">
                            {block.body}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </article>

              <hr class="border-t border-gold/25" />

              {/* ══════════════ 05 · TOURISM ══════════════ */}
              <article
                ref={(el) => {
                  sectionRefs.current.tourism = el;
                }}
                data-section="tourism"
                class="scroll-mt-8 flex flex-col gap-10"
              >
                <SectionHeader title={ui.tabHeadings.tourism(meta.name)} />

                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {tourismPlaces.map((place, idx) => (
                    <div
                      key={idx}
                      class="bg-burgundy-deep border border-gold/30 rounded-2xl overflow-hidden flex flex-col"
                    >
                      <div class="w-full aspect-[16/10] bg-burgundy-velvet overflow-hidden">
                        <img
                          src={place.src}
                          alt={place.title}
                          loading="lazy"
                          decoding="async"
                          class="w-full h-full object-cover block"
                        />
                      </div>
                      <div class="p-5 flex flex-col gap-1.5 flex-1">
                        <h3 class="text-xl lg:text-2xl font-bold text-ink-inverse leading-snug">
                          {place.title}
                        </h3>
                        <p class="text-base text-tinted leading-relaxed">{place.subtitle}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            </>
          )}
        </div>

        {/* Subtle Ivory Founding Day Bottom Icon Strip */}
        <img
          src="/images/ui/icon-strip-bottom-ivory.webp"
          alt=""
          aria-hidden="true"
          draggable={false}
          class="pointer-events-none select-none w-full h-[104px] lg:h-[126px] object-cover object-center block"
        />
      </main>
      </div>
    </section>
  );
}
