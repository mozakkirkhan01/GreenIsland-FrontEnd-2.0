import type { PdfBuildContext } from '../../quotation-pdf-engine';
import { buildSectionBanner } from '../../components/section-title.component';
import { COLORS } from '../../theme/colors';
import { forcePageBreakBefore } from '../../helpers/page-break';

function coloredDot(color: string): any {
  return {
    width: 12,
    canvas: [{ type: 'ellipse', x: 3.5, y: 5.5, r1: 2.5, r2: 2.5, color }],
  };
}

function buildBulletItems(items: string[], dotColor: string): any[] {
  return items.map(text => ({
    columns: [
      coloredDot(dotColor),
      { width: '*', text, fontSize: 9.5, color: COLORS.textPrimary, lineHeight: 1.35 },
    ],
    columnGap: 6,
    margin: [2, 0, 0, 7],
  }));
}

export function buildInclusionSection(ctx: PdfBuildContext): any[] {
  const incItems = ctx.inclusions.map((i: any) => ctx.inclusionText(i)).filter(Boolean);
  const excItems = ctx.exclusions.map((e: any) => ctx.exclusionText(e)).filter(Boolean);
  if (!incItems.length && !excItems.length) return [];

  const nodes: any[] = [
    forcePageBreakBefore(buildSectionBanner('Inclusions/Exclusions')),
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
      ...buildBulletItems(incItems, COLORS.success),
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
      ...buildBulletItems(excItems, COLORS.danger),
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
        text: 'Anything not mentioned in the inclusions is excluded.',
        fontSize: 9.5,
        bold: true,
        color: COLORS.warningText,
      },
    ],
    columnGap: 6,
    margin: [2, 10, 0, 0],
  });

  return nodes;
}
