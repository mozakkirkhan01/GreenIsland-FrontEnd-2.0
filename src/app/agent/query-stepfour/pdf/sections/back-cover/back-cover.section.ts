import type { PdfBuildContext } from '../../quotation-pdf-engine';
import { COLORS } from '../../theme/colors';
import { CONTENT_WIDTH } from '../../theme/spacing';

export function buildBackCoverSection(ctx: PdfBuildContext, hasPriorContent = true): any[] {
  const trip = ctx.tripInfo;
  const companyName = (ctx.companyName || '').trim();
  const address = (ctx.companyAddress || '').trim();
  const consultantName = trip?.SalesPersonName || '-';
  const primary = ctx.design?.colors?.primary || COLORS.primary;

  const node: any = {
    margin: [0, 8, 0, 0],
    stack: [
      {
        columns: [
          {
            width: '50%',
            stack: [
              ...(ctx.logoImage
                ? [{ image: ctx.logoImage, fit: [155, 42], margin: [0, 0, 0, 8] }]
                : []),
              ...(companyName
                ? [{ text: companyName, fontSize: 10.5, bold: true, color: COLORS.textPrimary }]
                : []),
            ],
          },
          {
            width: '50%',
            stack: [
              { text: 'Your Holiday Consultant', fontSize: 9.5, color: COLORS.textSecondary, margin: [0, 2, 0, 6] },
              { text: consultantName, fontSize: 12, bold: true, color: COLORS.textPrimary, margin: [0, 0, 0, 4] },
              ...(ctx.salesPersonPhone
                ? [{ text: ctx.salesPersonPhone, fontSize: 9.5, color: primary }]
                : []),
            ],
          },
        ],
        columnGap: 16,
      },
      {
        canvas: [{ type: 'line', x1: 0, y1: 0, x2: CONTENT_WIDTH, y2: 0, lineWidth: 0.75, lineColor: COLORS.border }],
        margin: [0, 10, 0, 10],
      },
      ...(address
        ? [{ text: address, fontSize: 9, color: COLORS.textSecondary, lineHeight: 1.35 }]
        : []),
    ],
  };

  if (hasPriorContent) {
    node.pageBreak = 'before';
  }

  return [node];
}
