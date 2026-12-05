import { PDF_STYLES, PDF_DEFAULT_STYLE } from './theme/styles';
import { PAGE_MARGINS } from './theme/spacing';
import { COLORS } from './theme/colors';
import { ThemeConfig, ThemeConfigOverride, mergeThemeConfig } from './theme/theme.config';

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
  themeOverride?: ThemeConfigOverride | null;
}

const SECTION_BUILDERS: Array<(ctx: PdfBuildContext) => any[]> = [
  buildCoverSection,
  buildSummarySection,
  buildPackageSummarySection,
  buildAccommodationSection,
  buildTransportSection,
  buildItinerarySection,
  buildInclusionSection,
  buildTermsSection,
  buildBackCoverSection,
];

export class QuotationPdfEngine {
  build(ctx: PdfBuildContext): any {
    const theme = mergeThemeConfig(ctx.themeOverride);

    const resolvedCompanyName = (ctx.companyName || theme.agency.name || '').trim();
    const resolvedShortName = (ctx.companyShortName || theme.agency.shortName || resolvedCompanyName).trim();
    const resolvedPhone = (ctx.companyPhone || theme.agency.phone || '').trim();
    const resolvedEmail = (ctx.companyEmail || theme.agency.email || '').trim();
    const resolvedWebsite = (ctx.companyWebsite || theme.agency.website || '').trim();
    const resolvedAddress = (ctx.companyAddress || theme.agency.headOffice || '').trim();
    const resolvedCity = (ctx.companyCity || theme.agency.city || '').trim();
    const resolvedState = (ctx.companyState || theme.agency.state || '').trim();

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
    };

    const content = SECTION_BUILDERS.flatMap(build => build(normalizedCtx));

    return {
      pageSize: 'A4',
      pageMargins: PAGE_MARGINS,
      background: (currentPage: number, pageSize: any) =>
        currentPage === 1
          ? buildCoverBackground(normalizedCtx, pageSize)
          : buildWatermark(normalizedCtx, theme, pageSize, resolvedCompanyName),
      header: (currentPage: number) => buildHeader({
        shortName: resolvedShortName,
        logoImage: ctx.logoImage,
        website: resolvedWebsite,
        theme,
      }, currentPage),
      footer: (currentPage: number) => buildFooter({
        companyName: resolvedCompanyName,
        phone: resolvedPhone,
        email: resolvedEmail,
        address: resolvedAddress,
        city: resolvedCity,
        state: resolvedState,
        theme,
      }, currentPage),
      content,
      styles: PDF_STYLES,
      defaultStyle: PDF_DEFAULT_STYLE,
    };
  }
}

function buildWatermark(
  ctx: PdfBuildContext,
  theme: ThemeConfig,
  pageSize: { width: number; height: number },
  companyName?: string,
): any {
  if (!theme.watermark.enabled) return null;
  const companyLabel = (companyName || '').trim();
  if (!companyLabel) return null;

  const tripNo = ctx.tripInfo?.QuotationNo != null ? ctx.formatQuotationNo(ctx.tripInfo.QuotationNo) : '';
  const phrase = tripNo ? `${companyLabel}  \u2022  Trip# ${tripNo}  \u2022  ` : `${companyLabel}  \u2022  `;

  return {
    text: phrase.repeat(65),
    fontSize: theme.watermark.fontSize,
    color: COLORS.watermark,
    opacity: theme.watermark.opacity,
    angle: theme.watermark.angle,
    lineHeight: 2.3,
    absolutePosition: { x: -160, y: -180 },
    width: pageSize.width + 520,
  };
}

export { QuotationPdfEngine as QuotationPdfBuilder };
