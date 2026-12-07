import type { PdfBuildContext } from '../../quotation-pdf-engine';
import { buildSectionBanner } from '../../components/section-title.component';
import { richTextToPdfMake } from '../../helpers/html-to-pdfmake';
import { keepTogether } from '../../helpers/table-builder';
import { forcePageBreakBefore } from '../../helpers/page-break';
import { COLORS } from '../../theme/colors';

export function buildTermsSection(ctx: PdfBuildContext, hasPriorContent = true): any[] {
  if (ctx.removeTerms || !ctx.hasTerms) return [];

  const sectionTitle = ctx.sectionTitle?.('terms', 'Terms and Conditions') || 'Terms and Conditions';
  const fontSize = ctx.design?.baseFontSize || 9.5;
  const out: any[] = [];
  let first = true;

  for (const term of ctx.terms) {
    const html = ctx.termHtml(term);
    if (!html) continue;

    const rawNodes = richTextToPdfMake(html, ctx.sanitizeHtml);

    const body = rawNodes.map(n => ({
      fontSize,
      color: COLORS.textPrimary,
      lineHeight: 1.35,
      ...n,
    }));

    if (first) {
      const block = keepTogether([
        buildSectionBanner(sectionTitle, undefined, ctx.design?.colors, ctx.design?.bannerRadius),
        ...body.slice(0, 1),
      ]);
      out.push(hasPriorContent ? forcePageBreakBefore(block) : block);
      out.push(...body.slice(1));
      first = false;
    } else {
      out.push(...body);
    }
  }

  return out;
}
