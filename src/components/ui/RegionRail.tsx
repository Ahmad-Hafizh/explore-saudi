import { REGION_META } from '../../data/regions/index';
import { SAUDI_REGIONS_BY_ID } from '../../data/saduPatterns';
import { t } from '../../i18n/ui';
import {
  goToMap,
  openRegionTab,
  type Locale,
  type RegionTab,
} from '../../stores/kioskStore';

interface Props {
  locale: Locale;
  regionId: string;
  activeTab: RegionTab;
  onSelectTab: (tab: RegionTab) => void;
}

const TAB_ORDER: RegionTab[] = ['history', 'present', 'cities', 'culture', 'tourism'];

// Tone-on-tone burgundy/rose Sadu inks (no bright yellow/gold) for a calm embossed backdrop
const RAIL_SADU_INK_MAP: Record<string, string> = {
  '#4A2E22': '#E3BDCB',
  '#7E563F': '#B86E8A',
  '#A88868': '#C989A1',
  '#CBB494': '#E3BDCB',
  '#E3D3BA': '#3A041A',
  '#F0E5D1': '#3A041A',
};

export function RegionRail({ locale, regionId, activeTab, onSelectTab }: Props) {
  const ui = t(locale);
  const region = REGION_META[regionId] ?? REGION_META.SA01;
  const nextRegion = REGION_META[region.nextRegionId] ?? REGION_META.SA01;
  const saduRegion = SAUDI_REGIONS_BY_ID[region.id] ?? SAUDI_REGIONS_BY_ID.SA01;
  const patternId = `rail-sadu-${saduRegion.id}`;

  return (
    <aside class="kiosk-contain relative overflow-hidden w-full lg:w-[215px] xl:w-[265px] 2xl:w-[310px] lg:h-full shrink-0 bg-burgundy border-b lg:border-b-0 lg:border-e border-gold/20 flex flex-col justify-between py-3 px-4 md:px-6 lg:py-5 xl:py-8 lg:px-4 xl:px-6 gap-3 lg:gap-0">
      {/* Subtle region-specific Sadu decorative texture (pure vector SVG, centered horizontally) */}
      <div class="pointer-events-none select-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <svg
          width="576"
          height="100%"
          class="absolute top-0 left-1/2 -translate-x-1/2 h-full"
          dir="ltr"
        >
          <defs>
            <pattern
              id={patternId}
              patternUnits="userSpaceOnUse"
              x="144"
              y="0"
              width="288"
              height="128"
            >
              <g transform="scale(0.8)" opacity="0.045">
                {saduRegion.shapes.map((s, idx) => {
                  const fill = RAIL_SADU_INK_MAP[s.f] ?? '#E3BDCB';
                  return s.k === 'r' ? (
                    <rect key={idx} x={s.x} y={s.y} width={s.w} height={s.h} fill={fill} />
                  ) : (
                    <polygon key={idx} points={s.pts} fill={fill} />
                  );
                })}
              </g>
            </pattern>
          </defs>
          <rect width="576" height="100%" fill={`url(#${patternId})`} />
        </svg>
        {/* Soft tone-on-tone burgundy vignette so the center icons & labels stay calm and crisp */}
        <div
          class="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 82% 58% at 50% 48%, rgba(120,13,57,0.46) 0%, rgba(120,13,57,0.08) 72%, rgba(91,8,42,0.32) 100%)',
          }}
        />
      </div>

      {/* Top Region Name (+ compact actions on iPad portrait <lg) */}
      <div class="relative z-10 flex items-center justify-between lg:justify-center lg:text-center lg:pt-1 gap-3">
        <h2
          class="text-ink-inverse font-bold leading-[0.85] lg:leading-[0.75]"
          style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.8rem, min(3vw, 4.8vh), 3.8rem)' }}
        >
          {region.name}
        </h2>
        <div class="flex lg:hidden items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => openRegionTab(nextRegion.id, 'history')}
            class="kiosk-press h-11 px-4 rounded-full bg-burgundy-deep border border-gold/40 text-gold font-bold text-sm flex items-center gap-1.5 cursor-pointer"
          >
            <span>{nextRegion.name}</span>
            <span aria-hidden="true">→</span>
          </button>
          <button
            type="button"
            onClick={goToMap}
            class="kiosk-press h-11 px-4 rounded-full bg-canvas text-dark font-bold text-sm flex items-center gap-1.5 cursor-pointer"
          >
            <span>{ui.backToMap}</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M19 12H5M11 6l-6 6 6 6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </button>
        </div>
      </div>

      {/* Middle: 5 Sculpted 3D-Icon Scroll-Spy Nav Items (horizontal strip on iPad portrait <lg, vertical stack on lg+) */}
      <nav
        class="relative z-10 flex flex-row lg:flex-col items-center justify-around lg:justify-center gap-1 lg:gap-2 xl:gap-3.5 my-auto"
        aria-label="أقسام المنطقة"
      >
        {TAB_ORDER.map((tabKey) => {
          const isActive = tabKey === activeTab;
          const iconSrc = isActive
            ? `/images/ui/icon-3d-${tabKey}.webp`
            : `/images/ui/icon-3d-${tabKey}-muted.webp`;
          return (
            <button
              key={tabKey}
              type="button"
              onClick={() => onSelectTab(tabKey)}
              class="kiosk-press group flex flex-col items-center justify-center gap-1 lg:gap-1.5 py-1 px-2 lg:px-5 rounded-2xl cursor-pointer focus-visible:outline-2 focus-visible:outline-gold"
            >
              <img
                src={iconSrc}
                alt=""
                aria-hidden="true"
                draggable={false}
                class="w-8 h-8 md:w-9 md:h-9 lg:w-9 lg:h-9 xl:w-12 xl:h-12 2xl:w-14 2xl:h-14 object-contain block"
              />
              <span
                class={`text-sm md:text-base lg:text-base xl:text-lg 2xl:text-xl font-bold leading-none transition-opacity duration-200 ${
                  isActive ? 'text-ink-inverse opacity-100' : 'text-[#C67B95] opacity-85 group-hover:opacity-100'
                }`}
              >
                {ui.tabs[tabKey]}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Bottom (lg+): Next Region Gradient Card + Tent Ivory Back-to-Map Pill */}
      <div class="relative z-10 hidden lg:flex flex-col gap-2.5 xl:gap-3.5">
        <button
          type="button"
          onClick={() => openRegionTab(nextRegion.id, 'history')}
          class="kiosk-press relative w-full h-[68px] xl:h-[84px] rounded-2xl overflow-hidden border border-ink-inverse/45 text-start cursor-pointer shadow-[0_6px_18px_rgba(40,4,18,0.28)]"
        >
          <img
            src={nextRegion.cardImage}
            alt={nextRegion.name}
            loading="lazy"
            decoding="async"
            class="absolute inset-0 w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            class="absolute inset-0"
            style={{
              background:
                'linear-gradient(to left, #5B3508 0%, #5B3508 42%, rgba(91,53,8,0.88) 60%, rgba(91,53,8,0.12) 100%)',
            }}
          />
          <div class="relative z-10 h-full flex flex-col justify-center items-start px-3.5 xl:px-4">
            <span class="text-[11px] xl:text-[12px] text-ink-inverse/80 leading-tight">
              {ui.nextRegion}
            </span>
            <div class="text-base xl:text-xl font-bold text-ink-inverse flex items-center gap-1.5 mt-0.5">
              <span aria-hidden="true">→</span>
              <span>{nextRegion.name}</span>
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={goToMap}
          class="kiosk-press w-full min-h-[50px] xl:min-h-[60px] rounded-full bg-canvas text-dark font-bold text-base xl:text-xl leading-none px-4 xl:px-5 flex items-center justify-center gap-2 cursor-pointer shadow-[0_6px_18px_rgba(40,4,18,0.24)]"
        >
          <span>{ui.backToMap}</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" class="shrink-0">
            <path d="M19 12H5M11 6l-6 6 6 6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
      </div>
    </aside>
  );
}
