import type { ComponentChildren } from 'preact';

interface Props {
  children: ComponentChildren;
  class?: string;
}

/**
 * Crisp 4K-safe SVG woven Sadu tapestry border inspired by traditional Najdi textile frames:
 * dark outer/inner trim lines, crimson-burgundy band, repeating ivory & desert-gold
 * nested diamonds with chevron separators, and seamless corner rosettes.
 */
function CornerRosette({ id }: { id: string }) {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      class="block shrink-0"
    >
      <rect width="32" height="32" fill="#780D39" />
      {/* Subtle woven warp/weft grain */}
      <rect width="32" height="32" fill={`url(#${id}-grain)`} opacity="0.16" />
      {/* Outer & inner framing rules */}
      <rect x="0.75" y="0.75" width="30.5" height="30.5" stroke="#2B0414" stroke-width="1.5" />
      <rect x="3.5" y="3.5" width="25" height="25" stroke="#D39D55" stroke-width="0.9" opacity="0.65" />
      {/* Corner Sadu star-diamond rosette */}
      <polygon points="16,5 27,16 16,27 5,16" fill="#FEF9E6" />
      <polygon points="16,8.5 23.5,16 16,23.5 8.5,16" fill="#780D39" />
      <polygon points="16,11.5 20.5,16 16,20.5 11.5,16" fill="#D39D55" />
      <polygon points="16,14 18,16 16,18 14,16" fill="#2B0414" />
      {/* Tiny ivory corner accents */}
      <polygon points="5,5 9,5 5,9" fill="#FEF9E6" opacity="0.85" />
      <polygon points="27,5 23,5 27,9" fill="#FEF9E6" opacity="0.85" />
      <polygon points="5,27 9,27 5,23" fill="#FEF9E6" opacity="0.85" />
      <polygon points="27,27 23,27 27,23" fill="#FEF9E6" opacity="0.85" />
      <defs>
        <pattern id={`${id}-grain`} width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="1" fill="#2B0414" />
          <rect y="2" width="2" height="1" fill="#FEF9E6" />
        </pattern>
      </defs>
    </svg>
  );
}

function HorizontalBand({ id }: { id: string }) {
  return (
    <svg
      class="block flex-1 h-[32px] min-w-0"
      width="100%"
      height="32"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <pattern id={`${id}-h`} width="36" height="32" patternUnits="userSpaceOnUse">
          {/* Crimson-burgundy woven ground */}
          <rect width="36" height="32" fill="#780D39" />
          {/* Subtle woven weft lines */}
          <line x1="0" y1="6" x2="36" y2="6" stroke="#2B0414" stroke-width="0.6" opacity="0.22" />
          <line x1="0" y1="16" x2="36" y2="16" stroke="#2B0414" stroke-width="0.6" opacity="0.18" />
          <line x1="0" y1="26" x2="36" y2="26" stroke="#2B0414" stroke-width="0.6" opacity="0.22" />
          {/* Dark outer & inner trim borders */}
          <rect x="0" y="0" width="36" height="2.2" fill="#2B0414" />
          <rect x="0" y="29.8" width="36" height="2.2" fill="#2B0414" />
          {/* Delicate gold inner stitch lines */}
          <line x1="0" y1="4" x2="36" y2="4" stroke="#D39D55" stroke-width="0.8" opacity="0.6" />
          <line x1="0" y1="28" x2="36" y2="28" stroke="#D39D55" stroke-width="0.8" opacity="0.6" />
          {/* Small top & bottom ivory chevron triangles between diamonds */}
          <polygon points="0,4.5 4.5,4.5 0,9" fill="#FEF9E6" opacity="0.88" />
          <polygon points="36,4.5 31.5,4.5 36,9" fill="#FEF9E6" opacity="0.88" />
          <polygon points="0,27.5 4.5,27.5 0,23" fill="#FEF9E6" opacity="0.88" />
          <polygon points="36,27.5 31.5,27.5 36,23" fill="#FEF9E6" opacity="0.88" />
          {/* Main woven ivory Sadu diamond */}
          <polygon points="18,5.5 31.5,16 18,26.5 4.5,16" fill="#FEF9E6" />
          {/* Inner crimson diamond */}
          <polygon points="18,8.5 27.5,16 18,23.5 8.5,16" fill="#780D39" />
          {/* Inner ivory & gold jewel center */}
          <polygon points="18,11.2 23.8,16 18,20.8 12.2,16" fill="#D39D55" />
          <polygon points="18,13.6 20.8,16 18,18.4 15.2,16" fill="#2B0414" />
        </pattern>
      </defs>
      <rect width="100%" height="32" fill={`url(#${id}-h)`} />
    </svg>
  );
}

function VerticalBand({ id }: { id: string }) {
  return (
    <svg
      class="block w-[32px] h-full shrink-0"
      width="32"
      height="100%"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <pattern id={`${id}-v`} width="32" height="36" patternUnits="userSpaceOnUse">
          {/* Crimson-burgundy woven ground */}
          <rect width="32" height="36" fill="#780D39" />
          {/* Subtle woven warp lines */}
          <line x1="6" y1="0" x2="6" y2="36" stroke="#2B0414" stroke-width="0.6" opacity="0.22" />
          <line x1="16" y1="0" x2="16" y2="36" stroke="#2B0414" stroke-width="0.6" opacity="0.18" />
          <line x1="26" y1="0" x2="26" y2="36" stroke="#2B0414" stroke-width="0.6" opacity="0.22" />
          {/* Dark outer & inner trim borders */}
          <rect x="0" y="0" width="2.2" height="36" fill="#2B0414" />
          <rect x="29.8" y="0" width="2.2" height="36" fill="#2B0414" />
          {/* Delicate gold inner stitch lines */}
          <line x1="4" y1="0" x2="4" y2="36" stroke="#D39D55" stroke-width="0.8" opacity="0.6" />
          <line x1="28" y1="0" x2="28" y2="36" stroke="#D39D55" stroke-width="0.8" opacity="0.6" />
          {/* Small left & right ivory chevron triangles between diamonds */}
          <polygon points="4.5,0 4.5,4.5 9,0" fill="#FEF9E6" opacity="0.88" />
          <polygon points="4.5,36 4.5,31.5 9,36" fill="#FEF9E6" opacity="0.88" />
          <polygon points="27.5,0 27.5,4.5 23,0" fill="#FEF9E6" opacity="0.88" />
          <polygon points="27.5,36 27.5,31.5 23,36" fill="#FEF9E6" opacity="0.88" />
          {/* Main woven ivory Sadu diamond */}
          <polygon points="16,4.5 26.5,18 16,31.5 5.5,18" fill="#FEF9E6" />
          {/* Inner crimson diamond */}
          <polygon points="16,8.5 23.5,18 16,27.5 8.5,18" fill="#780D39" />
          {/* Inner ivory & gold jewel center */}
          <polygon points="16,12.2 20.8,18 16,23.8 11.2,18" fill="#D39D55" />
          <polygon points="16,15.2 18.4,18 16,20.8 13.6,18" fill="#2B0414" />
        </pattern>
      </defs>
      <rect width="32" height="100%" fill={`url(#${id}-v)`} />
    </svg>
  );
}

export function SaduTapestryFrame({ children, class: className = '' }: Props) {
  return (
    <div
      class={`relative flex flex-col bg-[#2B0414] p-[3px] rounded-lg shadow-[0_22px_54px_rgba(43,4,20,0.28)] ${className}`}
    >
      {/* Top Sadu Tapestry Row */}
      <div class="flex flex-row items-center shrink-0">
        <CornerRosette id="sadu-tl" />
        <HorizontalBand id="sadu-top" />
        <CornerRosette id="sadu-tr" />
      </div>

      {/* Middle Row: Right Band + Inner Photo Viewport + Left Band */}
      <div class="flex flex-row items-stretch flex-1 min-h-0">
        <VerticalBand id="sadu-start" />
        <div class="relative flex-1 min-w-0 min-h-0 bg-burgundy-deep overflow-hidden border-[2px] border-[#2B0414]">
          {children}
        </div>
        <VerticalBand id="sadu-end" />
      </div>

      {/* Bottom Sadu Tapestry Row */}
      <div class="flex flex-row items-center shrink-0">
        <CornerRosette id="sadu-bl" />
        <HorizontalBand id="sadu-bottom" />
        <CornerRosette id="sadu-br" />
      </div>
    </div>
  );
}
