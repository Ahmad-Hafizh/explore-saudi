import { useEffect, useRef, useState } from 'preact/hooks';
import {
  SADU_INK_MAP,
  SAUDI_REGIONS_LIST as regionsList,
  SAUDI_VIEWBOX,
} from '../../data/saduPatterns';
import { REGION_META } from '../../data/regions/index';
import type { Locale } from '../../stores/kioskStore';

interface Props {
  locale: Locale;
  interactive?: boolean;
  ambient?: boolean;
  onSelectRegion?: (regionId: string) => void;
}

const MIN_SCALE = 1;
const MAX_SCALE = 3.2;
const DRAG_THRESHOLD_PX = 8;

const GROUP_BY_ID: Record<string, 'b1' | 'b2' | 'b3' | 'b4'> = {
  SA01: 'b1', SA03: 'b1', SA12: 'b1', SA11: 'b1', SA09: 'b1',
  SA04: 'b2', SA06: 'b2', SA14: 'b2',
  SA05: 'b3', SA07: 'b3',
  SA02: 'b4', SA08: 'b4', SA10: 'b4',
};

const TWO_LINE_LABELS: Record<string, string> = {
  SA04: 'المنطقة\nالشرقية',
  SA02: 'مكة\nالمكرمة',
  SA03: 'المدينة\nالمنورة',
  SA08: 'الحدود\nالشمالية',
};

const BURGUNDY_GROUPS: Record<'b1' | 'b2' | 'b3' | 'b4', { fill: string; opacity: string }> = {
  b1: { fill: '#780D39', opacity: '0.10' },
  b2: { fill: '#6A0B32', opacity: '0.10' },
  b3: { fill: '#861442', opacity: '0.095' },
  b4: { fill: '#5C092B', opacity: '0.11' },
};

export function SaudiMap({ locale, interactive = true, ambient = false, onSelectRegion }: Props) {
  const prefix = ambient ? 'amb' : 'map';
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  // Transform state (top-left origin in LTR px): updated directly on DOM via rAF, zero re-renders during gestures
  const tfRef = useRef({ x: 0, y: 0, scale: 1 });
  const rafRef = useRef<number | null>(null);
  const settleTimerRef = useRef<number | null>(null);
  const pendingAnimateRef = useRef(false);

  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const dragRef = useRef<{ startPx: number; startPy: number; startX: number; startY: number; moved: boolean } | null>(
    null,
  );
  const pinchRef = useRef<{
    startDist: number;
    startScale: number;
    contentMidX: number;
    contentMidY: number;
  } | null>(null);
  const suppressClickRef = useRef(false);

  const [isZoomed, setIsZoomed] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [canFullscreen, setCanFullscreen] = useState(false);

  useEffect(() => {
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    const root = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void> | void;
    };
    setCanFullscreen(Boolean(root.requestFullscreen || root.webkitRequestFullscreen));

    const syncFullscreen = () => {
      setIsFullscreen(Boolean(doc.fullscreenElement || doc.webkitFullscreenElement));
    };
    syncFullscreen();
    document.addEventListener('fullscreenchange', syncFullscreen);
    document.addEventListener('webkitfullscreenchange', syncFullscreen);
    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreen);
      document.removeEventListener('webkitfullscreenchange', syncFullscreen);
    };
  }, []);

  function toggleFullscreen() {
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    const root = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void> | void;
    };
    const active = Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);
    try {
      if (active) {
        if (doc.exitFullscreen) void doc.exitFullscreen();
        else if (doc.webkitExitFullscreen) void doc.webkitExitFullscreen();
      } else {
        if (root.requestFullscreen) void root.requestFullscreen();
        else if (root.webkitRequestFullscreen) void root.webkitRequestFullscreen();
      }
    } catch {
      // Ignore if browser blocks fullscreen gesture
    }
  }

  function clamp(x: number, y: number, scale: number) {
    const s = Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));
    const el = containerRef.current;
    if (!el || s <= 1.0005) {
      return { x: 0, y: 0, scale: 1 };
    }
    const minX = el.clientWidth * (1 - s);
    const minY = el.clientHeight * (1 - s);
    return {
      x: Math.max(minX, Math.min(0, x)),
      y: Math.max(minY, Math.min(0, y)),
      scale: s,
    };
  }

  function scheduleCrispSettle(delayMs = 150) {
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
    }
    settleTimerRef.current = window.setTimeout(() => {
      settleTimerRef.current = null;
      const stage = stageRef.current;
      // Clear will-change once gesture settles so the browser re-rasterizes vector SVG & HTML text crisply at exact zoomed DPI
      if (stage) {
        stage.style.willChange = 'auto';
      }
    }, delayMs);
  }

  function commitTransform() {
    rafRef.current = null;
    const stage = stageRef.current;
    const { x, y, scale } = tfRef.current;
    const animate = pendingAnimateRef.current;
    if (stage) {
      stage.style.willChange = 'transform';
      stage.style.transition = animate ? 'transform 200ms ease-out' : 'none';
      stage.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(5)})`;
    }
    pendingAnimateRef.current = false;
    scheduleCrispSettle(animate ? 240 : 140);
    const zoomedNow = scale > 1.02;
    setIsZoomed((prev) => (prev === zoomedNow ? prev : zoomedNow));
  }

  function scheduleTransform(x: number, y: number, scale: number, animate = false) {
    tfRef.current = clamp(x, y, scale);
    pendingAnimateRef.current = animate;
    if (animate) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      commitTransform();
      return;
    }
    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(commitTransform);
    }
  }

  function zoomAt(factor: number, clientX?: number, clientY?: number, animate = false) {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const fx = clientX !== undefined ? clientX - rect.left : rect.width * 0.35;
    const fy = clientY !== undefined ? clientY - rect.top : rect.height * 0.5;

    const cur = tfRef.current;
    const nextScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, cur.scale * factor));
    if (Math.abs(nextScale - cur.scale) < 0.0001) return;

    const contentX = (fx - cur.x) / cur.scale;
    const contentY = (fy - cur.y) / cur.scale;
    const nextX = fx - contentX * nextScale;
    const nextY = fy - contentY * nextScale;
    scheduleTransform(nextX, nextY, nextScale, animate);
  }

  function resetView() {
    scheduleTransform(0, 0, 1, true);
  }

  // Attach window-level pointer move/up/cancel + non-passive wheel + resize listeners
  useEffect(() => {
    if (!interactive || ambient) return;
    const el = containerRef.current;
    if (!el) return;

    const onWindowPointerMove = (e: PointerEvent) => {
      const ptrs = pointersRef.current;
      if (!ptrs.has(e.pointerId)) return;
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (ptrs.size === 2 && pinchRef.current) {
        const [p1, p2] = Array.from(ptrs.values());
        const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1;
        const rect = el.getBoundingClientRect();
        const curMidX = (p1.x + p2.x) / 2 - rect.left;
        const curMidY = (p1.y + p2.y) / 2 - rect.top;

        const p = pinchRef.current;
        const nextScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, p.startScale * (dist / p.startDist)));
        const nextX = curMidX - p.contentMidX * nextScale;
        const nextY = curMidY - p.contentMidY * nextScale;
        scheduleTransform(nextX, nextY, nextScale, false);
        suppressClickRef.current = true;
        return;
      }

      if (ptrs.size === 1 && dragRef.current) {
        const d = dragRef.current;
        const dx = e.clientX - d.startPx;
        const dy = e.clientY - d.startPy;
        if (!d.moved && Math.hypot(dx, dy) >= DRAG_THRESHOLD_PX) {
          d.moved = true;
          suppressClickRef.current = true;
        }
        if (d.moved && tfRef.current.scale > 1.001) {
          scheduleTransform(d.startX + dx, d.startY + dy, tfRef.current.scale, false);
        }
      }
    };

    const onWindowPointerEnd = (e: PointerEvent) => {
      const ptrs = pointersRef.current;
      if (!ptrs.has(e.pointerId)) return;
      ptrs.delete(e.pointerId);

      if (ptrs.size < 2) {
        pinchRef.current = null;
      }

      if (ptrs.size === 1) {
        const [rem] = Array.from(ptrs.values());
        dragRef.current = {
          startPx: rem.x,
          startPy: rem.y,
          startX: tfRef.current.x,
          startY: tfRef.current.y,
          moved: true,
        };
      } else if (ptrs.size === 0) {
        dragRef.current = null;
        if (suppressClickRef.current) {
          window.setTimeout(() => {
            suppressClickRef.current = false;
          }, 50);
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();

      // Trackpad 2-finger pinch (Chrome/Safari/Firefox emit ctrlKey=true)
      if (e.ctrlKey) {
        const factor = Math.exp(-e.deltaY * 0.01);
        zoomAt(factor, e.clientX, e.clientY, false);
        return;
      }

      // Trackpad 2-finger pan (only when zoomed in): apply every delta 1:1 on rAF
      if (tfRef.current.scale <= 1.001) return;
      const cur = tfRef.current;
      scheduleTransform(cur.x - e.deltaX, cur.y - e.deltaY, cur.scale, false);
    };

    const onResize = () => {
      const cur = tfRef.current;
      scheduleTransform(cur.x, cur.y, cur.scale, false);
    };

    window.addEventListener('pointermove', onWindowPointerMove, { passive: true });
    window.addEventListener('pointerup', onWindowPointerEnd);
    window.addEventListener('pointercancel', onWindowPointerEnd);
    el.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('pointermove', onWindowPointerMove);
      window.removeEventListener('pointerup', onWindowPointerEnd);
      window.removeEventListener('pointercancel', onWindowPointerEnd);
      el.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
        settleTimerRef.current = null;
      }
    };
  }, [interactive, ambient]);

  function handlePointerDown(e: PointerEvent) {
    if (!interactive || ambient) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if ((e.target as HTMLElement)?.closest('[data-map-control]')) return;

    const el = containerRef.current;
    if (!el) return;

    const ptrs = pointersRef.current;
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (ptrs.size === 1) {
      dragRef.current = {
        startPx: e.clientX,
        startPy: e.clientY,
        startX: tfRef.current.x,
        startY: tfRef.current.y,
        moved: false,
      };
      pinchRef.current = null;
    } else if (ptrs.size === 2) {
      const [p1, p2] = Array.from(ptrs.values());
      const startDist = Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1;
      const rect = el.getBoundingClientRect();
      const startMidX = (p1.x + p2.x) / 2 - rect.left;
      const startMidY = (p1.y + p2.y) / 2 - rect.top;
      const cur = tfRef.current;

      pinchRef.current = {
        startDist,
        startScale: cur.scale,
        contentMidX: (startMidX - cur.x) / cur.scale,
        contentMidY: (startMidY - cur.y) / cur.scale,
      };
      dragRef.current = null;
      suppressClickRef.current = true;
    }
  }

  function handleRegionClick(regionId: string) {
    if (!interactive || !onSelectRegion || suppressClickRef.current) return;
    onSelectRegion(regionId);
  }

  const mapVisual = ambient ? (
    <svg
      viewBox={SAUDI_VIEWBOX}
      class="w-full h-full select-none opacity-20 pointer-events-none"
      dir="ltr"
      aria-hidden="true"
    >
      <g>
        {regionsList.map((reg) => (
          <path
            key={reg.id}
            d={reg.d}
            fill="#CBB9A0"
            stroke="#8E7B68"
            stroke-width="1.4"
            stroke-linejoin="round"
            stroke-linecap="round"
          />
        ))}
      </g>
    </svg>
  ) : (
    <div class="relative [container-type:size] w-[min(100cqw,calc(100cqh*1000/824))] h-[min(100cqh,calc(100cqw*824/1000))] shrink-0">
      {/* Pure Vector Inline SVG: 13 Burgundy Regions + Vector Sadu Patterns + Crisp White Outlines */}
      <svg
        viewBox={SAUDI_VIEWBOX}
        class="absolute inset-0 w-full h-full select-none"
        dir="ltr"
        role="img"
        aria-label={locale === 'ar' ? 'خريطة مناطق المملكة العربية السعودية الـ ١٣' : 'Interactive map of the 13 regions of Saudi Arabia'}
      >
        <defs>
          {regionsList.map((reg) => {
            const g = BURGUNDY_GROUPS[GROUP_BY_ID[reg.id] ?? 'b1'];
            return (
              <pattern
                key={reg.id}
                id={`${prefix}-pat-${reg.id}`}
                patternUnits="userSpaceOnUse"
                x={reg.patX}
                y={reg.patY}
                width={reg.patW}
                height={reg.patH}
              >
                <g transform={`scale(${reg.patScale})`} opacity={g.opacity}>
                  {reg.shapes.map((s, idx) => {
                    const fill = SADU_INK_MAP[s.f] ?? '#FEF9E6';
                    return s.k === 'r' ? (
                      <rect key={idx} x={s.x} y={s.y} width={s.w} height={s.h} fill={fill} />
                    ) : (
                      <polygon key={idx} points={s.pts} fill={fill} />
                    );
                  })}
                </g>
              </pattern>
            );
          })}
        </defs>

        <g>
          {regionsList.map((reg) => {
            const meta = REGION_META[reg.id];
            const label = meta ? meta.name : reg.id;
            const g = BURGUNDY_GROUPS[GROUP_BY_ID[reg.id] ?? 'b1'];
            return (
              <g
                key={reg.id}
                role={interactive ? 'button' : undefined}
                tabIndex={interactive ? 0 : undefined}
                aria-label={label}
                onClick={() => handleRegionClick(reg.id)}
                onKeyDown={
                  interactive && onSelectRegion
                    ? (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectRegion(reg.id);
                        }
                      }
                    : undefined
                }
                class="cursor-pointer focus:outline-none"
              >
                <path d={reg.d} fill={g.fill} />
                <path d={reg.d} fill={`url(#${prefix}-pat-${reg.id})`} />
                <path d={reg.d} class={interactive ? 'saudi-region-path' : undefined} />
                <path
                  d={reg.d}
                  fill="none"
                  stroke="#FFFFFF"
                  stroke-width="2.2"
                  stroke-linejoin="round"
                  stroke-linecap="round"
                  pointer-events="none"
                />
              </g>
            );
          })}
        </g>
      </svg>

      {/* Real HTML Harir Bold Region Labels (razor-sharp subpixel Arabic rendering at any zoom level) */}
      <div class="pointer-events-none select-none absolute inset-0" dir="ltr">
        {regionsList.map((reg) => {
          const meta = REGION_META[reg.id];
          const label = TWO_LINE_LABELS[reg.id] ?? (meta ? meta.name : reg.id);
          const isTwoLine = reg.id in TWO_LINE_LABELS;
          const leftPct = (reg.cx / 1000) * 100;
          const topPct = (reg.cy / 824) * 100;
          // Fluid scale proportional to SVG viewBox height (824)
          const sizeCqh = ((reg.fontSize * 0.94) / 824) * 100;
          return (
            <span
              key={`lbl-${reg.id}`}
              dir="rtl"
              style={{
                left: `${leftPct.toFixed(3)}%`,
                top: `${topPct.toFixed(3)}%`,
                fontSize: `${sizeCqh.toFixed(2)}cqh`,
              }}
              class={`absolute -translate-x-1/2 -translate-y-1/2 font-bold text-ink-inverse text-center ${
                isTwoLine ? 'whitespace-pre-line leading-[0.85]' : 'whitespace-nowrap leading-none'
              }`}
            >
              {label}
            </span>
          );
        })}
      </div>
    </div>
  );

  if (!interactive || ambient) {
    return mapVisual;
  }

  return (
    <div
      ref={containerRef}
      dir="ltr"
      onPointerDown={handlePointerDown}
      class="relative w-full h-full overflow-hidden touch-none select-none cursor-grab active:cursor-grabbing"
    >
      <div
        ref={stageRef}
        style={{ transformOrigin: '0 0' }}
        class="w-full h-full px-4 pt-52 pb-28 lg:pl-8 lg:pr-[27%] lg:pt-10 lg:pb-4 xl:pl-14 xl:pr-[25%] xl:pt-14 xl:pb-5"
      >
        <div class="w-full h-full flex items-center justify-center [container-type:size]">
          {mapVisual}
        </div>
      </div>

      {/* Icon-Only Map Controls in the Open Bottom-Left Corner — Baseline-Aligned with Story CTA across iPad/MacBook/Desktop */}
      <div
        class="pointer-events-none absolute bottom-8 left-6 md:bottom-10 md:left-8 lg:bottom-10 lg:left-8 xl:bottom-[88px] xl:left-12 z-30"
        dir="ltr"
      >
        <div
          data-map-control="true"
          class="pointer-events-auto flex flex-row items-center gap-2 xl:gap-2.5 p-2 xl:p-2.5 rounded-full bg-elevated border-2 border-dark/20 shadow-[0_12px_32px_rgba(91,53,8,0.18)]"
        >
        <button
          type="button"
          onClick={() => zoomAt(1.35, undefined, undefined, true)}
          aria-label="تكبير الخريطة"
          title="تكبير الخريطة"
          class="kiosk-press w-10 h-10 xl:w-12 xl:h-12 rounded-full bg-canvas text-dark border border-dark/25 hover:bg-burgundy hover:text-ink-inverse hover:border-burgundy active:bg-burgundy active:text-ink-inverse transition-colors duration-150 flex items-center justify-center cursor-pointer"
        >
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M10 4V16M4 10H16" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => zoomAt(0.74, undefined, undefined, true)}
          aria-label="تصغير الخريطة"
          title="تصغير الخريطة"
          class="kiosk-press w-10 h-10 xl:w-12 xl:h-12 rounded-full bg-canvas text-dark border border-dark/25 hover:bg-burgundy hover:text-ink-inverse hover:border-burgundy active:bg-burgundy active:text-ink-inverse transition-colors duration-150 flex items-center justify-center cursor-pointer"
        >
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M4 10H16" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" />
          </svg>
        </button>
        <button
          type="button"
          onClick={resetView}
          aria-label="إعادة ضبط الخريطة"
          title="إعادة ضبط الخريطة"
          class={`kiosk-press w-10 h-10 xl:w-12 xl:h-12 rounded-full transition-colors duration-150 flex items-center justify-center cursor-pointer ${
            isZoomed
              ? 'bg-burgundy text-ink-inverse border border-burgundy'
              : 'bg-canvas text-dark border border-dark/25 hover:bg-burgundy hover:text-ink-inverse hover:border-burgundy'
          }`}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M3 12a9 9 0 1 0 3-6.7L3 8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
            <path d="M3 3v5h5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
        {canFullscreen && (
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'خروج من ملء الشاشة' : 'ملء الشاشة'}
            title={isFullscreen ? 'خروج من ملء الشاشة' : 'ملء الشاشة'}
            class={`kiosk-press w-10 h-10 xl:w-12 xl:h-12 rounded-full transition-colors duration-150 flex items-center justify-center cursor-pointer ${
              isFullscreen
                ? 'bg-dark text-ink-inverse border border-dark'
                : 'bg-canvas text-dark border border-dark/25 hover:bg-burgundy hover:text-ink-inverse hover:border-burgundy'
            }`}
          >
            {isFullscreen ? (
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M8 3v5H3M16 3v5h5M8 21v-5H3M16 21v-5h5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            ) : (
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            )}
          </button>
        )}
        </div>
      </div>
    </div>
  );
}
