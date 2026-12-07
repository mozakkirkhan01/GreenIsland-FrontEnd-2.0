import { buildPdfStyles, PDF_DEFAULT_STYLE } from './theme/styles';
import { PAGE_MARGINS } from './theme/spacing';
import { COLORS } from './theme/colors';
import {
  ThemeConfig,
  ThemeConfigOverride,
  mergeThemeConfig,
  PdfBuilderConfig,
  PdfSectionKey,
  mergePdfBuilderConfig,
  expandWatermarkPlaceholders,
} from './theme/theme.config';

import { buildHeader } from './components/header.component';
import { buildFooter } from './components/footer.component';

import { buildCoverSection, buildCoverBackground } from './sections/cover/cover.section';
import { buildSummarySection } from './sections/summary/summary.section';
import { buildPackageSummarySection } from './sections/package-summary/package-summary.section';
import { buildAccommodationSection } from './sections/accommodation/accommodation.section';
import { buildTransportSection } from './sections/transport/transport.section';
import { buildItinerarySection } from './sections/itinerary/itinerary.section';
import { buildInclusionSection } from './sections/inclusion/inclusion.section';
import { buildTermsSection } from './sections/terms/terms.section';
import { buildBackCoverSection } from './sections/back-cover/back-cover.section';

export interface PdfBuildContext {
  tripInfo: any;
  quoteHeader: any;
  pricing?: any;
  packageTypes: any[];
  hotelsByPackage: (pkgId: number) => any[];
  similarHotels: any[];
  specialInclusions: any[];
  hasSimilarHotels: (quoteHotelId: number) => boolean;
  daySlots: any[];
  servicesForDay: (dayNumber: number) => any[];
  activityGroupsForDay: (dayNumber: number) => any[];
  activityGroupTitle: (group: any) => string;
  serviceTitle: (svc: any) => string;
  serviceSubtitle: (svc: any) => string;
  serviceBreakdown: (svc: any) => string;
  serviceDetail?: (svc: any) => string;
  paxSummary?: (hotelRow: any) => string;
  daySchedule: (dayNumber: number) => { title: string; intro: string; sections: { heading: string; body: string }[] } | null;
  rawDaySchedule: (dayNumber: number) => string;
  inclusions: any[];
  exclusions: any[];
  inclusionText: (i: any) => string;
  exclusionText: (e: any) => string;
  terms: any[];
  hasTerms: boolean;
  termHtml: (t: any) => string;
  packageQuotePrice: (pkgId: number) => number;
  packageGrandTotal: (pkgId: number) => number;
  packageCostPrice: (pkgId: number) => number;
  guestCategoryTotals: (pkgId: number) => { label: string; count: number; paxLabel: string; amount: number }[];
  isOverallPricing: (pkgId: number) => boolean;
  pricingSnapshots: any[];
  packageSummaries: any[];
  isGstIncluded?: (pkgId: number) => boolean;
  durationLabel: string;
  totalGuestCount: number;
  formatCurrency: (n: number) => string;
  formatQuotationNo: (n: any) => string;
  ordinal: (n: number) => string;
  formatDateShort: (v: any) => string;
  formatDateLong: (v: any) => string;
  removeTransportActivities: boolean;
  removeItinerary: boolean;
  removeTerms: boolean;
  hideTotalPrice: boolean;
  coverImage: string | null;
  coverIsPoster?: boolean;
  logoImage: string | null;
  sanitizeHtml: (html: string) => string;
  salesPersonPhone?: string;
  companyName?: string;
  companyShortName?: string;
  companyPhone?: string;
  companyEmail?: string;
  companyWebsite?: string;
  companyAddress?: string;
  companyCity?: string;
  companyState?: string;
  hotelImages?: Record<number, string>;
  defaultHotelImage?: string | null;
  themeOverride?: ThemeConfigOverride | null;
  builderConfig?: Partial<PdfBuilderConfig> | string | null;
  resolvedFontFamily?: string;
  /** Resolved internally by QuotationPdfEngine; read-only for section builders. */
  design?: PdfBuilderConfig;
  /** Resolves a section banner heading with PdfBuilder override fallback. */
  sectionTitle?: (key: PdfSectionKey, fallback: string) => string;
}

const SECTION_BUILDER_MAP: Record<PdfSectionKey, (ctx: PdfBuildContext, hasPriorContent: boolean) => any[]> = {
  summary: (ctx) => buildSummarySection(ctx),
  price: (ctx) => buildPackageSummarySection(ctx),
  hotels: (ctx, prior) => buildAccommodationSection(ctx, prior),
  transport: (ctx) => buildTransportSection(ctx),
  itinerary: (ctx) => buildItinerarySection(ctx),
  inclusions: (ctx, prior) => buildInclusionSection(ctx, prior),
  terms: (ctx, prior) => buildTermsSection(ctx, prior),
  closing: (ctx, prior) => buildBackCoverSection(ctx, prior),
};

export class QuotationPdfEngine {
  build(ctx: PdfBuildContext): any {
    const design = mergePdfBuilderConfig(ctx.builderConfig);
    const theme = mergeThemeConfig({
      ...ctx.themeOverride,
      watermark: {
        ...design.watermark,
        ...(ctx.themeOverride?.watermark || {}),
      },
    });

    const resolvedCompanyName = (ctx.companyName || theme.agency.name || '').trim();
    const resolvedShortName = (ctx.companyShortName || theme.agency.shortName || resolvedCompanyName).trim();
    const resolvedPhone = (ctx.companyPhone || theme.agency.phone || '').trim();
    const resolvedEmail = (ctx.companyEmail || theme.agency.email || '').trim();
    const resolvedWebsite = (ctx.companyWebsite || theme.agency.website || '').trim();
    const resolvedAddress = (ctx.companyAddress || theme.agency.headOffice || '').trim();
    const resolvedCity = (ctx.companyCity || theme.agency.city || '').trim();
    const resolvedState = (ctx.companyState || theme.agency.state || '').trim();

    const titleMap = new Map<PdfSectionKey, string>(
      design.sections.map(s => [s.key, s.title]),
    );

    const normalizedCtx: PdfBuildContext = {
      ...ctx,
      companyName: resolvedCompanyName,
      companyShortName: resolvedShortName,
      companyPhone: resolvedPhone,
      companyEmail: resolvedEmail,
      companyWebsite: resolvedWebsite,
      companyAddress: resolvedAddress,
      companyCity: resolvedCity,
      companyState: resolvedState,
      design,
      sectionTitle: (key: PdfSectionKey, fallback: string) => (titleMap.get(key) || '').trim() || fallback,
    };

    const bodyNodes: any[] = [];
    for (const sec of design.sections) {
      if (!sec.visible) continue;
      const builder = SECTION_BUILDER_MAP[sec.key];
      if (!builder) continue;
      const chunk = builder(normalizedCtx, bodyNodes.length > 0);
      if (chunk?.length) {
        bodyNodes.push(...chunk);
      }
    }

    const content = [
      ...buildCoverSection(normalizedCtx),
      ...bodyNodes,
    ];

    const bottomMargin = design.footerMode === 'compact' ? 38 : PAGE_MARGINS[3];
    const effectiveMargins: [number, number, number, number] = [
      PAGE_MARGINS[0],
      PAGE_MARGINS[1],
      PAGE_MARGINS[2],
      bottomMargin,
    ];

    const activeFont = (ctx.resolvedFontFamily || design.fontFamily || PDF_DEFAULT_STYLE.font).trim();

    return {
      pageSize: 'A4',
      pageMargins: effectiveMargins,
      background: (currentPage: number, pageSize: any) =>
        currentPage === 1
          ? buildCoverBackground(normalizedCtx, pageSize)
          : buildWatermark(normalizedCtx, theme, pageSize, resolvedCompanyName),
      header: (currentPage: number) => buildHeader({
        shortName: resolvedShortName,
        logoImage: ctx.logoImage,
        website: resolvedWebsite,
        theme,
        design,
      }, currentPage),
      footer: (currentPage: number) => buildFooter({
        companyName: resolvedCompanyName,
        phone: resolvedPhone,
        email: resolvedEmail,
        address: resolvedAddress,
        city: resolvedCity,
        state: resolvedState,
        theme,
        design,
      }, currentPage),
      content,
      styles: buildPdfStyles(design),
      defaultStyle: {
        ...PDF_DEFAULT_STYLE,
        font: activeFont,
        fontSize: design.baseFontSize || PDF_DEFAULT_STYLE.fontSize,
      },
    };
  }
}

function buildWatermark(
  ctx: PdfBuildContext,
  theme: ThemeConfig,
  pageSize: { width: number; height: number },
  companyName?: string,
): any {
  const wm = ctx.design?.watermark || theme.watermark;
  if (!wm.enabled || wm.opacity <= 0) return null;

  const companyLabel = (companyName || '').trim();
  const tripNo = ctx.tripInfo?.QuotationNo != null ? ctx.formatQuotationNo(ctx.tripInfo.QuotationNo) : '';

  let unit = '';
  const customText = (wm.text || '').trim();
  if (customText) {
    const expanded = expandWatermarkPlaceholders(customText, companyLabel, tripNo);
    unit = expanded ? `${expanded}  \u2022  ` : '';
  } else if (companyLabel) {
    unit = tripNo ? `${companyLabel}  \u2022  Trip# ${tripNo}  \u2022  ` : `${companyLabel}  \u2022  `;
  }

  if (!unit) return null;

  return {
    text: unit.repeat(65),
    fontSize: wm.fontSize || 9.5,
    color: COLORS.watermark,
    opacity: wm.opacity,
    angle: wm.angle ?? -28,
    lineHeight: 2.3,
    absolutePosition: { x: -160, y: -180 },
    width: pageSize.width + 520,
  };
}

export { QuotationPdfEngine as QuotationPdfBuilder };
