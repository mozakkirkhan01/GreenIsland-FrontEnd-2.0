import type { PdfBuildContext } from '../../quotation-pdf-engine';
import { buildSectionBanner } from '../../components/section-title.component';
import { htmlToPdfMake, markdownFallbackToPdfMake, looksLikeHtml } from '../../helpers/html-to-pdfmake';
import { keepTogether } from '../../helpers/table-builder';
import { forcePageBreakBefore } from '../../helpers/page-break';
import { COLORS } from '../../theme/colors';

export function buildTermsSection(ctx: PdfBuildContext): any[] {
  if (ctx.removeTerms || !ctx.hasTerms) return [];

  const out: any[] = [];
  let first = true;

  for (const term of ctx.terms) {
    const html = ctx.termHtml(term);
    if (!html) continue;

    const rawNodes = looksLikeHtml(html)
      ? htmlToPdfMake(ctx.sanitizeHtml(html))
      : markdownFallbackToPdfMake(html);

    const body = rawNodes.map(n => ({
      fontSize: 9.5,
      color: COLORS.textPrimary,
      lineHeight: 1.35,
      ...n,
    }));

    if (first) {
      out.push(forcePageBreakBefore(keepTogether([buildSectionBanner('Terms and Conditions'), ...body.slice(0, 1)])));
      out.push(...body.slice(1));
      first = false;
    } else {
      out.push(...body);
    }
  }

  return out;
}
