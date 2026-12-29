import { t } from '../../i18n/ui';
import {
  goToFoundingDay,
  openRegionHub,
  type Locale,
} from '../../stores/kioskStore';
import { SaudiMap } from '../map/SaudiMap';

interface Props {
  locale: Locale;
}

export function MapScreen({ locale }: Props) {
  const ui = t(locale);

  return (
    <section class="kiosk-enter relative w-full h-full bg-canvas overflow-hidden">
      {/* Fullscreen Interactive 13-Region Burgundy Sadu Map */}
      <div class="absolute inset-0">
        <SaudiMap locale={locale} interactive={true} onSelectRegion={openRegionHub} />
      </div>

      {/* Smooth right-edge fade blending the zoomed map into Tent Ivory canvas (landscape/desktop) */}
      <div
        aria-hidden="true"
        class="pointer-events-none hidden lg:block absolute inset-y-0 right-0 w-[35%] z-10"
        style={{
          background:
            'linear-gradient(to left, #FEF9E6 0%, #FEF9E6 60%, rgba(254, 249, 230, 0.86) 78%, rgba(254, 249, 230, 0) 100%)',
        }}
      />

      {/* Official Founding Day Top & Bottom Low-Opacity Icon Strips */}
      <img
        src="/images/ui/icon-strip-top-burgundy.webp"
        alt=""
        aria-hidden="true"
        draggable={false}
        class="pointer-events-none select-none absolute top-2 inset-x-0 w-full h-[68px] md:h-[84px] xl:h-[118px] object-cover object-center z-[15]"
      />
      <img
        src="/images/ui/icon-strip-bottom-burgundy.webp"
        alt=""
        aria-hidden="true"
        draggable={false}
        class="pointer-events-none select-none absolute bottom-1 inset-x-0 w-full h-[76px] md:h-[94px] xl:h-[132px] object-cover object-center z-[15]"
      />

      {/* Editorial Column — Top/Bottom overlay on iPad portrait (<lg), Right column on iPad landscape / MacBook / Desktop (lg+) */}
      <div class="pointer-events-none absolute inset-0 lg:inset-y-0 lg:left-auto lg:right-0 z-20 w-full lg:w-[31%] lg:min-w-[310px] xl:min-w-[360px] lg:max-w-[540px] flex flex-col justify-between px-6 py-8 md:px-8 md:py-10 lg:px-8 lg:py-10 xl:px-12 xl:py-16">
        <div class="flex flex-col gap-2 xl:gap-3 pt-2 lg:pt-3 max-w-[360px] lg:max-w-none">
          <h1
            class="text-burgundy font-bold leading-[0.75] tracking-normal"
            style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(3.1rem, min(7.6vw, 10.5vh), 9rem)' }}
          >
            <span class="block whitespace-nowrap">{ui.mapTitleLine1}</span>
            <span class="block whitespace-nowrap">{ui.mapTitleLine2}</span>
            <span class="block whitespace-nowrap">{ui.mapTitleLine3}</span>
          </h1>
          <p class="text-dark text-base md:text-lg xl:text-2xl font-bold mt-2 xl:mt-4">
            يوم بدينا · ١١٣٩هـ / ١٧٢٧م
          </p>
          <p class="text-ink-muted text-base md:text-lg xl:text-2xl leading-[1.65] xl:leading-[1.75]">
            استكشف تاريخ وحاضر وثقافة وسياحة ١٣ منطقة سعودية. {ui.mapHint}.
          </p>
          <p class="text-dark/80 text-sm md:text-base xl:text-xl font-bold mt-0.5 xl:mt-1">
            مشروع صالح الشمري وأحمد حفيظ
          </p>
        </div>

        {/* Reach-Zone Action Button — Bottom-Right baseline-aligned with bottom-left map controls */}
        <div class="pointer-events-auto flex flex-col gap-3 max-w-[280px] lg:max-w-[400px] pb-0 xl:pb-6">
          <button
            type="button"
            onClick={goToFoundingDay}
            class="kiosk-press min-h-[58px] xl:min-h-[70px] rounded-full bg-burgundy text-ink-inverse border-2 border-burgundy text-lg md:text-xl xl:text-2xl font-bold leading-none px-7 xl:px-8 flex items-center justify-center shadow-[0_6px_20px_rgba(120,13,57,0.22)] cursor-pointer"
          >
            {ui.foundingStoryBtn}
          </button>
        </div>
      </div>
    </section>
  );
}
