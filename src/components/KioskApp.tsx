import { useEffect } from 'preact/hooks';
import { useStore } from '@nanostores/preact';
import {
  $activeRegionId,
  $activeTab,
  $locale,
  $screen,
  resetToIdle,
} from '../stores/kioskStore';
import { MapScreen } from './screens/MapScreen';
import { RegionDetailScreen } from './screens/RegionDetailScreen';
import { FoundingDayScreen } from './screens/FoundingDayScreen';
import { QuizScreen } from './screens/QuizScreen';

const IDLE_TIMEOUT_MS = 90_000;

export function KioskApp() {
  const locale = useStore($locale);
  const screen = useStore($screen);
  const regionId = useStore($activeRegionId);
  const activeTab = useStore($activeTab);

  // Auto-reset kiosk back to the Interactive Map after 90 seconds of inactivity
  useEffect(() => {
    if (screen === 'map') return;

    let timer = window.setTimeout(resetToIdle, IDLE_TIMEOUT_MS);
    const resetTimer = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(resetToIdle, IDLE_TIMEOUT_MS);
    };

    window.addEventListener('pointerdown', resetTimer, { passive: true });
    window.addEventListener('keydown', resetTimer, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pointerdown', resetTimer);
      window.removeEventListener('keydown', resetTimer);
    };
  }, [screen]);

  return (
    <div
      class="w-screen h-screen overflow-hidden bg-canvas"
      dir={locale === 'ar' ? 'rtl' : 'ltr'}
      onContextMenu={(e) => e.preventDefault()}
    >
      {screen === 'map' && <MapScreen locale={locale} />}
      {screen === 'region' && (
        <RegionDetailScreen locale={locale} regionId={regionId} activeTab={activeTab} />
      )}
      {screen === 'founding-day' && <FoundingDayScreen locale={locale} />}
      {screen === 'quiz' && <QuizScreen locale={locale} />}
    </div>
  );
}
