import { COLORS } from './colors';

/**
 * Company branding configuration.
 * Keep agency defaults empty — all company name, short name, phone, email,
 * website, and address fields are populated dynamically from the Company master
 * (/admin/company -> Company/CompanyList API) at PDF generation time.
 */

export interface BranchOffice {
  label: string;
  city: string;
}

export interface AgencyConfig {
  name: string;
  shortName: string;
  website: string;
  phone: string;
  email: string;
  headOffice: string;
  city: string;
  state: string;
  pinCode: string;
  branchOffices: BranchOffice[];
}

export interface WatermarkConfig {
  enabled: boolean;
  text: string;
  fontSize: number;
  opacity: number;
  angle: number;
}

export interface ThemeConfig {
  agency: AgencyConfig;
  watermark: WatermarkConfig;
}

export type PdfSectionKey =
  | 'summary'
  | 'price'
  | 'hotels'
  | 'transport'
  | 'itinerary'
  | 'inclusions'
  | 'terms'
  | 'closing';

export interface PdfSectionItemConfig {
  key: PdfSectionKey;
  label: string;
  title: string;
  visible: boolean;
}

export interface PdfHotelSectionConfig {
  title: string;
  addSimilarWord: boolean;
  cardStyle: 'image-text' | 'text-only';
  imagePosition: 'right' | 'left' | 'top';
  similarOptionsLabel: string;
}

export interface PdfCoverConfig {
  mode: 'poster' | 'photo-hero';
  eyebrow: string;
  headline: string;
  subtitle: string;
  scrimOpacity: number;
  showLogo: boolean;
  showSummaryCard: boolean;
  showConsultant: boolean;
  showContactBar: boolean;
  cardRadius: number;
  cardOpacity: number;
}

export interface PdfPaletteConfig {
  primary: string;
  headerGreen: string;
  headerLime: string;
  headerBlueWing: string;
  footerBlueBar: string;
  bannerGradStart: string;
  bannerGradEnd: string;
  bannerAccentBar: string;
  badgeBg: string;
  badgeBorder: string;
  badgeText: string;
  starColor: string;
}

export interface PdfBuilderConfig {
  schemaVersion: number;
  fontFamily: string;
  baseFontSize: number;
  bannerRadius: number;
  headerStyle: 'chevron' | 'minimal';
  footerMode: 'full' | 'compact';
  footerPrefix: string;
  watermark: WatermarkConfig;
  cover: PdfCoverConfig;
  colors: PdfPaletteConfig;
  hotels: PdfHotelSectionConfig;
  copy: {
    introText: string;
    exclusionWarning: string;
  };
  sections: PdfSectionItemConfig[];
}

export const THEME_CONFIG: ThemeConfig = {
  agency: {
    name: '',
    shortName: '',
    website: '',
    phone: '',
    email: '',
    headOffice: '',
    city: '',
    state: '',
    pinCode: '',
    branchOffices: [],
  },
  watermark: {
    enabled: true,
    text: '',
    fontSize: 9.5,
    opacity: 0.06,
    angle: -28,
  },
};

export interface ThemeConfigOverride {
  agency?: Partial<AgencyConfig>;
  watermark?: Partial<WatermarkConfig>;
}

export function mergeThemeConfig(override?: ThemeConfigOverride | null): ThemeConfig {
  if (!override) return THEME_CONFIG;
  return {
    agency: { ...THEME_CONFIG.agency, ...override.agency },
    watermark: { ...THEME_CONFIG.watermark, ...override.watermark },
  };
}

export const DEFAULT_PDF_SECTIONS: PdfSectionItemConfig[] = [
  { key: 'summary', label: 'Greeting & Trip Summary', title: 'Trip Summary', visible: true },
  { key: 'price', label: 'Quote Price Box', title: 'Quote Price', visible: true },
  { key: 'hotels', label: 'Hotels / Accommodations', title: 'Hotels / Accommodations', visible: true },
  { key: 'transport', label: 'Transportation and Activities', title: 'Transportation and Activities', visible: true },
  { key: 'itinerary', label: 'Day Wise Itinerary', title: 'Day Wise Itinerary', visible: true },
  { key: 'inclusions', label: 'Inclusions / Exclusions', title: 'Inclusions/Exclusions', visible: true },
  { key: 'terms', label: 'Terms & Conditions', title: 'Terms and Conditions', visible: true },
  { key: 'closing', label: 'Closing / Consultant Page', title: 'Closing Page', visible: true },
];

export const DEFAULT_PDF_BUILDER_CONFIG: PdfBuilderConfig = {
  schemaVersion: 2,
  fontFamily: 'Roboto',
  baseFontSize: 9.5,
  bannerRadius: 4,
  headerStyle: 'chevron',
  footerMode: 'full',
  footerPrefix: 'Head Office :',
  watermark: {
    enabled: true,
    text: '',
    fontSize: 9.5,
    opacity: 0.06,
    angle: -28,
  },
  cover: {
    mode: 'poster',
    eyebrow: "It's Time to Explore",
    headline: '',
    subtitle: 'Discover Your Next Adventure',
    scrimOpacity: 0.4,
    showLogo: true,
    showSummaryCard: true,
    showConsultant: true,
    showContactBar: true,
    cardRadius: 8,
    cardOpacity: 1,
  },
  colors: {
    primary: COLORS.primary,
    headerGreen: COLORS.headerGreenMid,
    headerLime: COLORS.headerLimeTrim,
    headerBlueWing: COLORS.headerBlueWing,
    footerBlueBar: COLORS.footerBlueBar,
    bannerGradStart: COLORS.bannerGradStart,
    bannerGradEnd: COLORS.bannerGradEnd,
    bannerAccentBar: COLORS.bannerAccentBar,
    badgeBg: COLORS.badgeBg,
    badgeBorder: COLORS.badgeBorder,
    badgeText: COLORS.badgeText,
    starColor: COLORS.starColor,
  },
  hotels: {
    title: 'Hotels / Accommodations',
    addSimilarWord: false,
    cardStyle: 'text-only',
    imagePosition: 'right',
    similarOptionsLabel: 'Similar Options',
  },
  copy: {
    introText: "Our sales team has put up this Quote regarding your upcoming trip. Please go through it and let's know if you would like any changes in any of the provided services. Contact details are provided at the end.",
    exclusionWarning: 'Anything not mentioned in the inclusions is excluded.',
  },
  sections: DEFAULT_PDF_SECTIONS.map(s => ({ ...s })),
};

export function createDefaultPdfBuilderConfig(): PdfBuilderConfig {
  return JSON.parse(JSON.stringify(DEFAULT_PDF_BUILDER_CONFIG));
}

export function mergePdfBuilderConfig(raw?: Partial<PdfBuilderConfig> | string | null): PdfBuilderConfig {
  const base = createDefaultPdfBuilderConfig();
  if (!raw) return base;

  let parsed: Partial<PdfBuilderConfig> | null = null;
  if (typeof raw === 'string') {
    try {
      parsed = JSON.parse(raw);
    } catch {
      return base;
    }
  } else {
    parsed = raw;
  }
  if (!parsed || typeof parsed !== 'object') return base;

  const mergedSections = Array.isArray(parsed.sections) && parsed.sections.length
    ? mergeSectionsList(parsed.sections, base.sections)
    : base.sections;

  const hotels = { ...base.hotels, ...(parsed.hotels || {}) };
  // Keep hotels section title synchronized cleanly
  const hotelSec = mergedSections.find(s => s.key === 'hotels');
  if (hotelSec && parsed.hotels?.title) {
    hotelSec.title = parsed.hotels.title;
  } else if (hotelSec && !parsed.hotels?.title) {
    hotels.title = hotelSec.title;
  }

  return {
    schemaVersion: Number(parsed.schemaVersion) || base.schemaVersion,
    fontFamily: (parsed.fontFamily || base.fontFamily).trim(),
    baseFontSize: Number(parsed.baseFontSize) > 0 ? Number(parsed.baseFontSize) : base.baseFontSize,
    bannerRadius: parsed.bannerRadius != null ? Number(parsed.bannerRadius) : base.bannerRadius,
    headerStyle: parsed.headerStyle === 'minimal' ? 'minimal' : 'chevron',
    footerMode: parsed.footerMode === 'compact' ? 'compact' : 'full',
    footerPrefix: parsed.footerPrefix ?? base.footerPrefix,
    watermark: { ...base.watermark, ...(parsed.watermark || {}) },
    cover: { ...base.cover, ...(parsed.cover || {}) },
    colors: { ...base.colors, ...(parsed.colors || {}) },
    hotels,
    copy: { ...base.copy, ...(parsed.copy || {}) },
    sections: mergedSections,
  };
}

function mergeSectionsList(incoming: Partial<PdfSectionItemConfig>[], defaults: PdfSectionItemConfig[]): PdfSectionItemConfig[] {
  const out: PdfSectionItemConfig[] = [];
  const seen = new Set<string>();

  for (const item of incoming) {
    if (!item?.key) continue;
    const def = defaults.find(d => d.key === item.key);
    if (!def || seen.has(def.key)) continue;
    seen.add(def.key);
    out.push({
      key: def.key,
      label: item.label || def.label,
      title: item.title || def.title,
      visible: item.visible !== false,
    });
  }

  for (const def of defaults) {
    if (!seen.has(def.key)) {
      out.push({ ...def });
    }
  }
  return out;
}

/** Expands template placeholders like {{CompanyName}}, {{TripNo}}, and {{trip.quotationNo}} in watermark text. */
export function expandWatermarkPlaceholders(template: string, companyName: string, tripNo: string): string {
  return (template || '')
    .replace(/\{\{\s*(?:Company\s*Name|company\.name)\s*\}\}/gi, companyName || '')
    .replace(/\{\{\s*(?:Trip\s*No|Quotation\s*No|trip\.quotationNo|trip\.tripNo)\s*\}\}/gi, tripNo || '')
    .trim();
}
