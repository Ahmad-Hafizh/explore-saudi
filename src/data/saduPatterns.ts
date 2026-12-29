import saudiData from './saudi-paths.json';

export interface SaduShape {
  k: 'r' | 'p';
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  pts?: string;
  f: string;
}

export interface PathRegion {
  id: string;
  d: string;
  tone: string;
  cx: number;
  cy: number;
  fontSize: number;
  patW: number;
  patH: number;
  patScale: number;
  patX: number;
  patY: number;
  shapes: SaduShape[];
}

export const SADU_INK_MAP: Record<string, string> = {
  '#4A2E22': '#E3BDCB',
  '#7E563F': '#B86E8A',
  '#A88868': '#C989A1',
  '#CBB494': '#E3BDCB',
  '#E3D3BA': '#3A041A',
  '#F0E5D1': '#3A041A',
};

export const SAUDI_VIEWBOX = saudiData.viewBox;
export const SAUDI_REGIONS_LIST = saudiData.regions as PathRegion[];
export const SAUDI_REGIONS_BY_ID: Record<string, PathRegion> = Object.fromEntries(
  SAUDI_REGIONS_LIST.map((r) => [r.id, r]),
);
