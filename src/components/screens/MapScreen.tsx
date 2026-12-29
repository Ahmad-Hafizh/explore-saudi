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

      {/* Smooth right-edge fade blending the zoomed map into Tent Ivory canvas */}
      <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-y-0 right-0 w-[46%] z-10"
        style={{
          background:
            'linear-gradient(to left, #FEF9E6 0%, #FEF9E6 50%, rgba(254, 249, 230, 0.88) 68%, rgba(254, 249, 230, 0) 100%)',
        }}
      />

      {/* Official Founding Day Top & Bottom Low-Opacity Icon Strips */}
      <img
        src="/images/ui/icon-strip-top-burgundy.webp"
        alt=""
        aria-hidden="true"
        draggable={false}
        class="pointer-events-none select-none absolute top-2 inset-x-0 w-full h-[96px] lg:h-[118px] object-cover object-center z-[15]"
      />
      <img
        src="/images/ui/icon-strip-bottom-burgundy.webp"
        alt=""
        aria-hidden="true"
        draggable={false}
        class="pointer-events-none select-none absolute bottom-1 inset-x-0 w-full h-[108px] lg:h-[132px] object-cover object-center z-[15]"
      />

      {/* Right (RTL start) Floating Editorial Column (leaves room for vertical right-edge map controls) */}
      <div class="pointer-events-none absolute inset-y-0 right-0 z-20 w-[40%] min-w-[420px] max-w-[700px] flex flex-col justify-between pr-24 lg:pr-28 pl-10 lg:pl-14 py-14 lg:py-16">
        <div class="flex flex-col gap-3 pt-4">
          <h1
            class="text-burgundy font-bold leading-[0.75] tracking-normal"
            style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(4.8rem, 8.2vw, 9.5rem)' }}
          >
            <span class="block whitespace-nowrap">{ui.mapTitleLine1}</span>
            <span class="block whitespace-nowrap">{ui.mapTitleLine2}</span>
            <span class="block whitespace-nowrap">{ui.mapTitleLine3}</span>
          </h1>
          <p class="text-dark text-lg lg:text-xl font-bold mt-3">
            يوم بدينا · ١١٣٩هـ / ١٧٢٧م
          </p>
          <p class="text-ink-muted text-lg lg:text-xl leading-relaxed">
            استكشف تاريخ وحاضر وثقافة وسياحة ١٣ منطقة سعودية. {ui.mapHint}.
          </p>
          <p class="text-dark/80 text-base lg:text-lg font-bold mt-1">
            مشروع صالح الشمري وأحمد حفيظ
          </p>
        </div>

        {/* Stacked Reach-Zone Action Buttons */}
        <div class="pointer-events-auto flex flex-col gap-4 max-w-[400px] pb-6">
          <button
            type="button"
            onClick={goToFoundingDay}
            class="kiosk-press min-h-[70px] rounded-full bg-burgundy text-ink-inverse border-2 border-burgundy text-2xl font-bold leading-none px-8 flex items-center justify-center shadow-[0_6px_20px_rgba(120,13,57,0.22)] cursor-pointer"
          >
            {ui.foundingStoryBtn}
          </button>
        </div>
      </div>
    </section>
  );
}
