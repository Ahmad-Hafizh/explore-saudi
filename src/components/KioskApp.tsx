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

  // Lock iPadOS/Safari page-level pinch-zoom and prevent fullscreen exit scroll/viewport drift
  useEffect(() => {
    const preventGesture = (e: Event) => {
      e.preventDefault();
    };
    const preventMultiTouchPageZoom = (e: TouchEvent) => {
      if (e.touches.length > 1) {
        e.preventDefault();
      }
    };
    const snapViewport = () => {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };

    document.addEventListener('gesturestart', preventGesture, { passive: false });
    document.addEventListener('gesturechange', preventGesture, { passive: false });
    document.addEventListener('gestureend', preventGesture, { passive: false });
    document.addEventListener('touchmove', preventMultiTouchPageZoom, { passive: false });
    document.addEventListener('fullscreenchange', snapViewport);
    document.addEventListener('webkitfullscreenchange', snapViewport);
    window.addEventListener('resize', snapViewport, { passive: true });
    window.visualViewport?.addEventListener('resize', snapViewport, { passive: true });

    return () => {
      document.removeEventListener('gesturestart', preventGesture);
      document.removeEventListener('gesturechange', preventGesture);
      document.removeEventListener('gestureend', preventGesture);
      document.removeEventListener('touchmove', preventMultiTouchPageZoom);
      document.removeEventListener('fullscreenchange', snapViewport);
      document.removeEventListener('webkitfullscreenchange', snapViewport);
      window.removeEventListener('resize', snapViewport);
      window.visualViewport?.removeEventListener('resize', snapViewport);
    };
  }, []);

  // Sync html/body + iOS status bar theme color so safe areas never show mismatched bars
  useEffect(() => {
    const bg = screen === 'region' ? '#780D39' : '#FEF9E6';
    document.documentElement.style.backgroundColor = bg;
    document.body.style.backgroundColor = bg;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', bg);
  }, [screen]);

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
      class={`fixed inset-0 w-full h-full overflow-hidden ${screen === 'region' ? 'bg-burgundy' : 'bg-canvas'}`}
      dir={locale === 'ar' ? 'rtl' : 'ltr'}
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
