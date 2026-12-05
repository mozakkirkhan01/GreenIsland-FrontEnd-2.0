export function formatINR(amount: number): string {
  if (amount == null || isNaN(amount)) return '0';
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Math.round(amount));
}

export function ordinalSuffix(n: number): string {
  const v = n % 100;
  if (v >= 11 && v <= 13) return 'th';
  switch (n % 10) {
    case 1: return 'st';
    case 2: return 'nd';
    case 3: return 'rd';
    default: return 'th';
  }
}

export function formatOrdinal(n: number): string {
  return `${n}${ordinalSuffix(n)}`;
}

/** Parses numeric star count from HotelCategoryName like "5*", "4 Star", "3* Deluxe". */
export function parseStarRating(raw: string | number | null | undefined): number {
  if (typeof raw === 'number') return Math.max(0, Math.min(5, Math.round(raw)));
  if (!raw) return 0;
  const m = String(raw).match(/([1-5])\s*(\*|star)?/i);
  return m ? Number(m[1]) : 0;
}

/** Normalizes "Breakfast (CP)" -> "Breakfast", "Dinner + Breakfast (MAP)" -> "Dinner + Breakfast", etc. */
export function normalizeMealPlanName(raw: string | null | undefined): string {
  if (!raw) return '-';
  const trimmed = raw.trim();
  const codeMatch = trimmed.match(/\(([^)]+)\)\s*$/);
  const code = codeMatch ? codeMatch[1].trim().toUpperCase() : trimmed.toUpperCase();
  const map: Record<string, string> = {
    CP: 'Breakfast',
    MAP: 'Dinner + Breakfast',
    AP: 'Lunch + Dinner + Breakfast',
    EP: 'Room Only',
  };
  return map[code] || trimmed.replace(/\s*\([^)]+\)\s*$/, '').trim() || trimmed;
}

/** "5th October" for hotel Check-in line */
export function formatCheckInDate(value: Date | string | null | undefined): string {
  if (!value) return '';
  const d = new Date(value);
  if (isNaN(d.getTime())) return '';
  const day = d.getDate();
  const month = d.toLocaleDateString('en-IN', { month: 'long' });
  return `${day}${ordinalSuffix(day)} ${month}`;
}

/** "05 October, 2026" for Page 2 summary */
export function formatCommaLongDate(value: Date | string | null | undefined): string {
  if (!value) return '';
  const d = new Date(value);
  if (isNaN(d.getTime())) return '';
  const dd = String(d.getDate()).padStart(2, '0');
  const month = d.toLocaleDateString('en-IN', { month: 'long' });
  const yyyy = d.getFullYear();
  return `${dd} ${month}, ${yyyy}`;
}

/** "Monday 5th October, 2026" for Pages 4-6 itinerary & '+' activity headers */
export function formatItineraryFullDate(value: Date | string | null | undefined): string {
  if (!value) return '';
  const d = new Date(value);
  if (isNaN(d.getTime())) return '';
  const weekday = d.toLocaleDateString('en-IN', { weekday: 'long' });
  const day = d.getDate();
  const month = d.toLocaleDateString('en-IN', { month: 'long' });
  const yyyy = d.getFullYear();
  return `${weekday} ${day}${ordinalSuffix(day)} ${month}, ${yyyy}`;
}

/** "Mon, 5 Oct" for Transportation table Day cell */
export function formatTransportShortDate(value: Date | string | null | undefined): string {
  if (!value) return '';
  const d = new Date(value);
  if (isNaN(d.getTime())) return '';
  const weekday = d.toLocaleDateString('en-IN', { weekday: 'short' });
  const day = d.getDate();
  const month = d.toLocaleDateString('en-IN', { month: 'short' });
  return `${weekday}, ${day} ${month}`;
}

/** Safe JSON array parse for TripInfo.ChildrenAges */
export function parseChildAges(raw: any): number[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.map(Number).filter(n => !isNaN(n));
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(Number).filter(n => !isNaN(n)) : [];
  } catch {
    return [];
  }
}

/** "2A, 2C(6y,4y)" for Cover Page */
export function formatCompactPax(trip: any): string {
  const adults = Number(trip?.NoOfAdults) || 0;
  const ages = parseChildAges(trip?.ChildrenAges);
  const parts: string[] = [`${adults}A`];
  if (ages.length) {
    parts.push(`${ages.length}C(${ages.map(a => `${a}y`).join(',')})`);
  }
  return parts.join(', ');
}

/** "2Ad. + 2Ch." from QuoteActivityEntry rows */
export function formatActivityEntriesPax(entries: any[]): string {
  if (!entries?.length) return '';
  return entries
    .map((e: any) => {
      const qty = Number(e.Qty) || 0;
      const rawType = String(e.PaxTypeLabel || e.PaxType || 'Adult').trim().toLowerCase();
      if (rawType.startsWith('ch')) return `${qty}Ch.`;
      if (rawType.startsWith('inf')) return `${qty}Inf.`;
      return `${qty}Ad.`;
    })
    .join(' + ');
}

export function slugify(value: string): string {
  return (value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function truncate(text: string, max: number): string {
  if (!text || text.length <= max) return text || '';
  return text.slice(0, max - 1).trimEnd() + '\u2026';
}

export function joinNonEmpty(parts: Array<string | null | undefined>, sep = ' \u2022 '): string {
  return parts.filter(Boolean).join(sep);
}
