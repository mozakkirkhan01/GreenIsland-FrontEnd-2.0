/**
 * Vector SVG icons for pdfmake 0.3.11 + legacy Unicode constants for backward compatibility.
 * Default Roboto in vfs_fonts lacks Unicode SMP emojis (phone/globe/pin/etc.), so active
 * components use the SVG helpers below (with explicit width/height) to render crisp icons.
 */
export const ICONS = {
  check: '\u2713',
  cross: '\u2715',
  star: '\u2605',
  starOutline: '\u2606',
  pin: '\u2726',
  calendar: '\u25A3',
  clock: '\u25F7',
  phone: '\u260E',
  mail: '\u2709',
  globe: '\u25CE',
  arrowRight: '\u2192',
  dot: '\u2022',
  diamond: '\u25C6',
};

export function starRating(count: number, max = 5): string {
  const n = Math.max(0, Math.min(max, Math.round(count || 0)));
  return ICONS.star.repeat(n) + ICONS.starOutline.repeat(max - n);
}

export const EMOJI = {
  phone: ICONS.phone,
  mail: ICONS.mail,
  globe: ICONS.globe,
  pin: ICONS.pin,
  calendar: ICONS.calendar,
  ticket: ICONS.diamond,
  hotel: ICONS.diamond,
  meal: ICONS.dot,
  bed: ICONS.dot,
  guests: ICONS.dot,
  sparkle: ICONS.star,
  check: ICONS.check,
};

export function svgPhone(color = '#111827', size = 8): any {
  return {
    svg: `<svg width="${size}" height="${size}" viewBox="0 0 24 24"><path fill="${color}" d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01z"/></svg>`,
    width: size,
    height: size,
  };
}

export function svgMail(color = '#111827', size = 8): any {
  return {
    svg: `<svg width="${size}" height="${size}" viewBox="0 0 24 24"><path fill="${color}" d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"/></svg>`,
    width: size,
    height: size,
  };
}

export function svgGlobe(color = '#FFFFFF', size = 8): any {
  return {
    svg: `<svg width="${size}" height="${size}" viewBox="0 0 24 24"><path fill="none" stroke="${color}" stroke-width="2" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM2 12h20M12 2c2.5 2.7 4 6.2 4 10s-1.5 7.3-4 10c-2.5-2.7-4-6.2-4-10s1.5-7.3 4-10z"/></svg>`,
    width: size,
    height: size,
  };
}

export function svgGlobeBadge(bg = '#FFFFFF', ink = '#1E293B', size = 10): any {
  return {
    svg: `<svg width="${size}" height="${size}" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.5" fill="${bg}"/><circle cx="12" cy="12" r="7.2" fill="none" stroke="${ink}" stroke-width="1.4"/><ellipse cx="12" cy="12" rx="3.2" ry="7.2" fill="none" stroke="${ink}" stroke-width="1.2"/><line x1="5" y1="9.5" x2="19" y2="9.5" stroke="${ink}" stroke-width="1.2"/><line x1="5" y1="14.5" x2="19" y2="14.5" stroke="${ink}" stroke-width="1.2"/></svg>`,
    width: size,
    height: size,
  };
}

export function svgPin(color = '#111827', size = 8): any {
  return {
    svg: `<svg width="${size}" height="${size}" viewBox="0 0 24 24"><path fill="${color}" d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/></svg>`,
    width: size,
    height: size,
  };
}

export function svgStar(filled = true, color = '#F3BA24', emptyColor = '#E5E7EB', size = 10): any {
  return {
    svg: `<svg width="${size}" height="${size}" viewBox="0 0 24 24"><path fill="${filled ? color : emptyColor}" d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>`,
    width: size,
    height: size,
  };
}

export function buildStarRatingSvgRow(count: number, max = 5, size = 10, activeColor = '#F3BA24'): any {
  const n = Math.max(0, Math.min(max, Math.round(count || 0)));
  return {
    columns: Array.from({ length: max }, (_, idx) => ({
      width: size + 2,
      ...svgStar(idx < n, activeColor, '#E5E7EB', size),
    })),
    columnGap: 0,
  };
}

export function svgPlane(color = '#6B7280', size = 11): any {
  return {
    svg: `<svg width="${size}" height="${size}" viewBox="0 0 24 24"><path fill="${color}" d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" transform="rotate(90 12 12)"/></svg>`,
    width: size,
    height: size,
  };
}

export function svgFinishFlag(color = '#374151', size = 11): any {
  return {
    svg: `<svg width="${size}" height="${size}" viewBox="0 0 24 24"><path fill="${color}" d="M4 21V4h10l1 2h5v9h-7l-1-2H6v8H4zm4-11h3v2h2v-2h3v2h-3v2h-2v-2H8v-2z"/></svg>`,
    width: size,
    height: size,
  };
}
