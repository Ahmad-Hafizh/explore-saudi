import { atom } from 'nanostores';

export type Locale = 'ar' | 'en';
export type Screen = 'map' | 'region' | 'founding-day' | 'quiz';
export type RegionTab = 'history' | 'present' | 'cities' | 'culture' | 'tourism';

export const $locale = atom<Locale>('ar');
export const $screen = atom<Screen>('map');
export const $activeRegionId = atom<string>('SA01');
export const $activeTab = atom<RegionTab>('history');

export function setLocale(next: Locale) {
  $locale.set(next);
  if (typeof document !== 'undefined') {
    document.documentElement.lang = next;
    document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr';
  }
}

export function openRegionHub(regionId: string) {
  $activeRegionId.set(regionId);
  $activeTab.set('history');
  $screen.set('region');
}

export function openRegionTab(regionId: string, tab: RegionTab) {
  $activeRegionId.set(regionId);
  $activeTab.set(tab);
  $screen.set('region');
}

export function switchTab(tab: RegionTab) {
  $activeTab.set(tab);
}

export function goToMap() {
  $screen.set('map');
}

export function goToFoundingDay() {
  $screen.set('founding-day');
}

export function goToQuiz() {
  $screen.set('quiz');
}

export function resetToIdle() {
  $screen.set('map');
}
