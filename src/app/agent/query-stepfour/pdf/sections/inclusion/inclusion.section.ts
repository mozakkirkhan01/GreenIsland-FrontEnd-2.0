import type { PdfBuildContext } from '../../quotation-pdf-engine';
import { buildSectionBanner } from '../../components/section-title.component';
import { COLORS } from '../../theme/colors';
import { forcePageBreakBefore } from '../../helpers/page-break';
import { richTextToPlainText } from '../../helpers/html-to-pdfmake';

function coloredDot(color: string): any {
  return {
    width: 12,
    canvas: [{ type: 'ellipse', x: 3.5, y: 5.5, r1: 2.5, r2: 2.5, color }],
  };
}

function buildBulletItems(items: string[], dotColor: string, fontSize: number): any[] {
  return items.map(text => ({
    columns: [
      coloredDot(dotColor),
      { width: '*', text, fontSize, color: COLORS.textPrimary, lineHeight: 1.35 },
    ],
    columnGap: 6,
    margin: [2, 0, 0, 7],
  }));
}

export function buildInclusionSection(ctx: PdfBuildContext, hasPriorContent = true): any[] {
  const incItems = ctx.inclusions
    .map((i: any) => richTextToPlainText(ctx.inclusionText(i), ctx.sanitizeHtml))
    .filter(Boolean);
  const excItems = ctx.exclusions
    .map((e: any) => richTextToPlainText(ctx.exclusionText(e), ctx.sanitizeHtml))
    .filter(Boolean);
  if (!incItems.length && !excItems.length) return [];

  const sectionTitle = ctx.sectionTitle?.('inclusions', 'Inclusions/Exclusions') || 'Inclusions/Exclusions';
  const fontSize = ctx.design?.baseFontSize || 9.5;
  const warningText = (ctx.design?.copy?.exclusionWarning || '').trim()
    || 'Anything not mentioned in the inclusions is excluded.';

  const banner = buildSectionBanner(sectionTitle, undefined, ctx.design?.colors, ctx.design?.bannerRadius);
  const nodes: any[] = [
    hasPriorContent ? forcePageBreakBefore(banner) : banner,
  ];

  if (incItems.length) {
    nodes.push(
      {
        text: 'Inclusions',
        fontSize: 11.5,
        bold: true,
        color: COLORS.textPrimary,
        decoration: 'underline',
        margin: [0, 4, 0, 12],
      },
      ...buildBulletItems(incItems, COLORS.success, fontSize),
    );
  }

  if (excItems.length) {
    nodes.push(
      {
        text: 'Exclusions',
        fontSize: 11.5,
        bold: true,
        color: COLORS.textPrimary,
        decoration: 'underline',
        margin: [0, incItems.length ? 22 : 4, 0, 12],
      },
      ...buildBulletItems(excItems, COLORS.danger, fontSize),
    );
  }

  nodes.push({
    columns: [
      {
        width: 14,
        canvas: [{ type: 'rect', x: 2, y: 0, w: 2.5, h: 12, color: COLORS.warningBar }],
      },
      {
        width: '*',
        text: warningText,
        fontSize,
        bold: true,
        color: COLORS.warningText,
      },
    ],
    columnGap: 6,
    margin: [2, 10, 0, 0],
  });

  return nodes;
}
