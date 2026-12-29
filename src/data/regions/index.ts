import { useEffect, useState } from 'preact/hooks';

export interface MediaImage {
  src: string;
  alt: string;
  position?: string;
}

export interface StoryBlock {
  heading: string;
  body: string;
  /** Optional explicit photos for this block: 1 = single hero, 2 = side-by-side, 3 = 1-large + 2-small bento, 4+ = 2x2 grid */
  images?: MediaImage[];
}

export interface StampPhoto {
  src: string;
  border: string;
  rotation: number;
  alt: string;
}

export interface CityItem {
  name: string;
  subtitle: string;
  src?: string;
}

export interface TourismPlace {
  title: string;
  subtitle: string;
  src: string;
  border: string;
}

export interface RegionContent {
  id: string;
  slug: string;
  history: {
    blocks: StoryBlock[];
    stamps: StampPhoto[];
  };
  present: {
    blocks: StoryBlock[];
    stamps: StampPhoto[];
  };
  cities?: CityItem[];
  culture: {
    blocks: StoryBlock[];
    stamps: StampPhoto[];
  };
  tourism: TourismPlace[];
}

export interface RegionMeta {
  id: string;
  slug: string;
  name: string;
  joinedYear: string;
  nextRegionId: string;
  cardImage: string;
}

/** Lightweight master index (~1.5KB) loaded synchronously for the Map & Rail */
export const REGION_META: Record<string, RegionMeta> = {
  SA01: { id: 'SA01', slug: 'riyadh', name: 'الرياض', joinedYear: '١٧٢٧م — ١٩٠٢م', nextRegionId: 'SA02', cardImage: '/images/regions/riyadh/tour_masmak_real.webp' },
  SA02: { id: 'SA02', slug: 'makkah', name: 'مكة المكرمة', joinedYear: '١٩٢٤م (١٣٤٣هـ)', nextRegionId: 'SA03', cardImage: '/images/regions/makkah/kaabah_1.webp' },
  SA03: { id: 'SA03', slug: 'madinah', name: 'المدينة المنورة', joinedYear: '١٩٢٥م (١٣٤٤هـ)', nextRegionId: 'SA04', cardImage: '/images/regions/madinah/pres_nabawi.webp' },
  SA04: { id: 'SA04', slug: 'eastern', name: 'المنطقة الشرقية', joinedYear: '١٩١٣م (١٣٣١هـ)', nextRegionId: 'SA05', cardImage: '/images/regions/eastern/u_ithra_3.webp' },
  SA05: { id: 'SA05', slug: 'qassim', name: 'القصيم', joinedYear: '١٩٠٤م (١٣٢٢هـ)', nextRegionId: 'SA06', cardImage: '/images/regions/qassim/city_buraidah.webp' },
  SA06: { id: 'SA06', slug: 'hail', name: 'حائل', joinedYear: '١٩٢١م (١٣٤٠هـ)', nextRegionId: 'SA07', cardImage: '/images/regions/hail/aarif_3.webp' },
  SA07: { id: 'SA07', slug: 'tabuk', name: 'تبوك', joinedYear: '١٩٢٦م (١٣٤٤هـ)', nextRegionId: 'SA08', cardImage: '/images/regions/tabuk/disah_2.webp' },
  SA08: { id: 'SA08', slug: 'northern-borders', name: 'الحدود الشمالية', joinedYear: '١٩٢٢م (١٣٤٠هـ)', nextRegionId: 'SA12', cardImage: '/images/regions/northern-borders/city_rafha_1.webp' },
  SA12: { id: 'SA12', slug: 'al-jawf', name: 'الجوف', joinedYear: '١٩٢٢م (١٣٤١هـ)', nextRegionId: 'SA14', cardImage: '/images/regions/al-jawf/marid_real.webp' },
  SA14: { id: 'SA14', slug: 'asir', name: 'عسير', joinedYear: '١٩٢٠م (١٣٣٨هـ)', nextRegionId: 'SA11', cardImage: '/images/regions/asir/rijal_1.webp' },
  SA11: { id: 'SA11', slug: 'al-bahah', name: 'الباحة', joinedYear: '١٩٢٠م (١٣٣٨هـ)', nextRegionId: 'SA09', cardImage: '/images/regions/al-bahah/thee_ain_real.webp' },
  SA09: { id: 'SA09', slug: 'jazan', name: 'جازان', joinedYear: '١٩٣٠م (١٣٤٩هـ)', nextRegionId: 'SA10', cardImage: '/images/regions/jazan/farasan_real.webp' },
  SA10: { id: 'SA10', slug: 'najran', name: 'نجران', joinedYear: '١٩٣٤م (١٣٥٣هـ)', nextRegionId: 'SA01', cardImage: '/images/regions/najran/alaan_real.webp' },
};

const LOADERS: Record<string, () => Promise<{ default: RegionContent }>> = {
  SA01: () => import('./riyadh.json'),
  SA02: () => import('./makkah.json'),
  SA03: () => import('./madinah.json'),
  SA04: () => import('./eastern.json'),
  SA05: () => import('./qassim.json'),
  SA06: () => import('./hail.json'),
  SA07: () => import('./tabuk.json'),
  SA08: () => import('./northern-borders.json'),
  SA09: () => import('./jazan.json'),
  SA10: () => import('./najran.json'),
  SA11: () => import('./al-bahah.json'),
  SA12: () => import('./al-jawf.json'),
  SA14: () => import('./asir.json'),
};

const contentCache = new Map<string, RegionContent>();

export async function loadRegionContent(regionId: string): Promise<RegionContent> {
  const id = LOADERS[regionId] ? regionId : 'SA01';
  const cached = contentCache.get(id);
  if (cached) return cached;
  const mod = await LOADERS[id]();
  contentCache.set(id, mod.default);
  return mod.default;
}

export function useRegionContent(regionId: string): RegionContent | null {
  const [data, setData] = useState<RegionContent | null>(() => contentCache.get(regionId) ?? null);

  useEffect(() => {
    let active = true;
    const cached = contentCache.get(regionId);
    if (cached) {
      setData(cached);
      return;
    }
    loadRegionContent(regionId).then((loaded) => {
      if (active) setData(loaded);
    });
    return () => {
      active = false;
    };
  }, [regionId]);

  return data;
}
