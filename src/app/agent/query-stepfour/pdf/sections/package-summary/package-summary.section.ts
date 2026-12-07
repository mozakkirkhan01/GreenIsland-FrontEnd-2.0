import type { PdfBuildContext } from '../../quotation-pdf-engine';
import { buildSectionBanner } from '../../components/section-title.component';
import { quotePriceTableLayout } from '../../helpers/layout';
import { COLORS } from '../../theme/colors';

function formatBreakdownPaxSuffix(b: { label: string; count: number; paxLabel: string }): string {
  const alreadyHasCount = /^\d+\s/.test(b.paxLabel || '');
  const qtyText = alreadyHasCount ? b.paxLabel : `${b.count} ${b.paxLabel}`;
  return `${b.label} x ${qtyText}`;
}

function buildSingleQuotePriceTable(ctx: PdfBuildContext, pkg: any): any {
  const total = ctx.packageGrandTotal(pkg.QuotePackageTypeId);
  const gstOn = ctx.isGstIncluded ? ctx.isGstIncluded(pkg.QuotePackageTypeId) : false;
  const isOverall = ctx.isOverallPricing ? ctx.isOverallPricing(pkg.QuotePackageTypeId) : true;
  const breakdown = !isOverall && ctx.guestCategoryTotals
    ? ctx.guestCategoryTotals(pkg.QuotePackageTypeId)
    : [];

  const totalStack: any[] = [
    { text: `${ctx.formatCurrency(total)} /-`, fontSize: 16, bold: true, color: COLORS.textPrimary, margin: [0, 0, 0, 4] },
    { text: gstOn ? '(including GST)' : '(excluding GST)', fontSize: 9, color: COLORS.textSecondary },
  ];

  if (!breakdown.length) {
    return {
      table: {
        widths: ['*'],
        body: [
          [{ text: 'Total (INR)', fontSize: 9.5, bold: true, color: COLORS.textPrimary }],
          [{ stack: totalStack }],
        ],
      },
      layout: quotePriceTableLayout,
      unbreakable: true,
      margin: [0, 0, 0, 14],
    };
  }

  const perPaxTable = {
    table: {
      widths: ['auto', '*'],
      body: breakdown.map(b => [
        { text: `${ctx.formatCurrency(b.amount)} /-`, fontSize: 9.5, bold: true, color: COLORS.textPrimary, margin: [0, 0, 6, 4] },
        { text: formatBreakdownPaxSuffix(b), fontSize: 9.5, bold: true, color: COLORS.textPrimary, lineHeight: 1.25, margin: [0, 0, 0, 6] },
      ]),
    },
    layout: {
      defaultBorder: false,
      paddingLeft: () => 0,
      paddingRight: () => 0,
      paddingTop: () => 0,
      paddingBottom: () => 0,
    },
  };

  return {
    table: {
      widths: ['45%', '55%'],
      body: [
        [
          { text: 'Total (INR)', fontSize: 9.5, bold: true, color: COLORS.textPrimary },
          { text: 'Per Pax (INR)', fontSize: 9.5, bold: true, color: COLORS.textPrimary },
        ],
        [
          { stack: totalStack },
          perPaxTable,
        ],
      ],
    },
    layout: quotePriceTableLayout,
    unbreakable: true,
    margin: [0, 0, 0, 14],
  };
}

export function buildPackageSummarySection(ctx: PdfBuildContext): any[] {
  if (ctx.hideTotalPrice || !ctx.packageTypes.length) return [];

  const count = ctx.packageTypes.length;
  const baseTitle = ctx.sectionTitle?.('price', 'Quote Price') || 'Quote Price';
  const bannerTitle = count === 1
    ? baseTitle
    : `${baseTitle} (${count} Package Categories/Options)`;
  const primary = ctx.design?.colors?.primary || COLORS.primary;

  const nodes: any[] = [
    buildSectionBanner(bannerTitle, undefined, ctx.design?.colors, ctx.design?.bannerRadius),
  ];

  ctx.packageTypes.forEach((pkg: any, idx: number) => {
    if (count > 1) {
      nodes.push({
        text: `Option ${idx + 1}: ${pkg.PackageTypeName || 'Package'}`,
        fontSize: 10.5,
        bold: true,
        color: primary,
        margin: [2, idx === 0 ? 0 : 6, 0, 6],
      });
    }
    nodes.push(buildSingleQuotePriceTable(ctx, pkg));
  });

  return nodes;
}
