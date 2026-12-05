import type { PdfBuildContext } from '../../quotation-pdf-engine';
import { COLORS } from '../../theme/colors';
import { formatCompactPax } from '../../helpers/formatter';
import { svgPlane, svgFinishFlag, svgPhone, svgMail, svgGlobe } from '../../theme/icons';
import { pageBreakMarker } from '../../helpers/page-break';

/**
 * Renders full-bleed Page 1 cover background (`currentPage === 1`) with zero margins:
 * - Destination poster artwork edge-to-edge (assets/img/covers/frontpage.jpg)
 * - Dynamic Company logo overlaid over the top logo badge (from Company master)
 * - Floating white rounded Trip Summary & Consultant card at bottom (above contact bar)
 * - Dynamic Company contact strip at bottom (MobileNo/AlternateNo, Email, Website from Company master)
 */
export function buildCoverBackground(ctx: PdfBuildContext, pageSize: { width: number; height: number }): any {
  const trip = ctx.tripInfo;
  const endDate = computeEndDate(trip);
  const nights = Number(trip?.NoOfNights) || 0;
  const days = nights + 1;
  const compactDuration = `(${nights}N/${days}D)`;
  const compactPax = formatCompactPax(trip);

  const phone = ctx.companyPhone || '';
  const email = ctx.companyEmail || '';
  const website = ctx.companyWebsite || '';

  const elements: any[] = [];

  if (ctx.coverImage) {
    elements.push({
      image: ctx.coverImage,
      cover: { width: pageSize.width, height: pageSize.height, align: 'center', valign: 'center' },
      absolutePosition: { x: 0, y: 0 },
    });
  }

  // Fallback typography when using a plain photo instead of a pre-designed cover poster
  if (!ctx.coverIsPoster) {
    elements.push(
      {
        absolutePosition: { x: 0, y: 0 },
        canvas: [{ type: 'rect', x: 0, y: 0, w: pageSize.width, h: 240, color: '#0F291E', fillOpacity: 0.45 }],
      },
      {
        absolutePosition: { x: 30, y: 95 },
        width: pageSize.width - 60,
        stack: [
          { text: "It's Time to Explore", fontSize: 22, bold: true, color: '#FFFFFF', alignment: 'center' },
          { text: (trip?.DestinationName || '').toUpperCase(), fontSize: 42, bold: true, color: '#FFFFFF', alignment: 'center', margin: [0, 2, 0, 2] },
          { text: 'Discover Your Next Adventure', fontSize: 16, italics: true, color: '#FFFFFF', alignment: 'center' },
        ],
      },
    );
  }

  // Overlay dynamic Company logo pill at top center so Company page logo changes take effect on Page 1 too
  if (ctx.logoImage) {
    elements.push(
      {
        absolutePosition: { x: (pageSize.width - 186) / 2, y: 12 },
        canvas: [{ type: 'rect', x: 0, y: 0, w: 186, h: 54, r: 8, color: '#FFFFFF' }],
      },
      {
        absolutePosition: { x: (pageSize.width - 154) / 2, y: 18 },
        image: ctx.logoImage,
        fit: [154, 42],
      },
    );
  }

  // Floating white rounded info card above bottom contact strip
  const cardX = 20;
  const cardY = 672;
  const cardW = pageSize.width - 40; // ~555.28pt
  const cardH = 118;
  const dividerX = Math.round(cardW * 0.65);

  elements.push(
    {
      absolutePosition: { x: cardX, y: cardY },
      canvas: [
        {
          type: 'rect',
          x: 0,
          y: 0,
          w: cardW,
          h: cardH,
          r: 8,
          color: '#FFFFFF',
          lineColor: '#E2E8F0',
          lineWidth: 0.75,
        },
        {
          type: 'line',
          x1: dividerX,
          y1: 12,
          x2: dividerX,
          y2: cardH - 12,
          lineWidth: 0.75,
          lineColor: COLORS.border,
        },
      ],
    },
    {
      absolutePosition: { x: cardX + 18, y: cardY + 14 },
      width: cardW - 36,
      columns: [
        {
          width: dividerX - 24,
          stack: [
            {
              text: [
                { text: 'Trip ID: ', fontSize: 10, color: COLORS.textSecondary },
                { text: `#${ctx.formatQuotationNo(trip?.QuotationNo)}`, fontSize: 10.5, bold: true, color: COLORS.textPrimary },
              ],
              margin: [0, 0, 0, 4],
            },
            {
              text: [
                { text: `${trip?.ContactName || 'Guest'}`, fontSize: 10, color: COLORS.textPrimary },
                ...(compactPax ? [{ text: `   \u2022   ${compactPax}`, fontSize: 10, bold: true, color: COLORS.textPrimary }] : []),
              ],
              margin: [0, 0, 0, 10],
            },
            {
              columns: [
                { width: 12, ...svgPlane('#6B7280', 11) },
                {
                  width: 155,
                  canvas: [
                    {
                      type: 'line',
                      x1: 2,
                      y1: 6,
                      x2: 150,
                      y2: 6,
                      lineWidth: 1,
                      dash: { length: 1, space: 2.5 },
                      lineColor: '#9CA3AF',
                    },
                  ],
                },
                { width: 12, ...svgFinishFlag('#374151', 11) },
              ],
              columnGap: 4,
              margin: [0, 0, 0, 10],
            },
            {
              text: [
                { text: 'Starts: ', fontSize: 9.5, color: COLORS.textSecondary },
                { text: ctx.formatDateShort(trip?.StartDate), fontSize: 9.5, bold: true, color: COLORS.textPrimary },
                { text: '      Ends: ', fontSize: 9.5, color: COLORS.textSecondary },
                { text: `${ctx.formatDateShort(endDate)} ${compactDuration}`, fontSize: 9.5, bold: true, color: COLORS.textPrimary },
              ],
            },
          ],
        },
        {
          width: '*',
          stack: [
            { text: 'Your Holiday Consultant', fontSize: 10, color: COLORS.textSecondary, margin: [0, 2, 0, 8] },
            { text: trip?.SalesPersonName || '-', fontSize: 11, bold: true, color: COLORS.textPrimary, margin: [0, 0, 0, 3] },
            ...(ctx.salesPersonPhone
              ? [{ text: ctx.salesPersonPhone, fontSize: 10, color: COLORS.textPrimary }]
              : []),
          ],
          margin: [18, 0, 0, 0],
        },
      ],
    },
  );

  // Dynamic Company contact footer strip across bottom edge of Page 1 (overrides any baked-in poster numbers)
  elements.push(
    {
      absolutePosition: { x: 0, y: pageSize.height - 42 },
      canvas: [{ type: 'rect', x: 0, y: 0, w: pageSize.width, h: 42, color: '#FFFFFF' }],
    },
    {
      absolutePosition: { x: 24, y: pageSize.height - 26 },
      width: pageSize.width - 48,
      columns: [
        ...(phone ? [{
          width: 'auto',
          columns: [
            { width: 9, ...svgPhone('#111827', 8), margin: [0, 1, 4, 0] },
            { width: 'auto', text: phone, fontSize: 8.5, color: COLORS.textPrimary },
          ],
          margin: [0, 0, 18, 0],
        }] : []),
        ...(email ? [{
          width: 'auto',
          columns: [
            { width: 9, ...svgMail('#111827', 8), margin: [0, 1, 4, 0] },
            { width: 'auto', text: email, fontSize: 8.5, color: COLORS.textPrimary },
          ],
          margin: [0, 0, 18, 0],
        }] : []),
        ...(website ? [{
          width: '*',
          columns: [
            { width: 9, ...svgGlobe('#111827', 8), margin: [0, 1, 4, 0] },
            { width: '*', text: website, fontSize: 8.5, color: COLORS.textPrimary },
          ],
        }] : []),
      ],
    },
  );

  return { stack: elements };
}

export function buildCoverSection(_ctx: PdfBuildContext): any[] {
  return [pageBreakMarker()];
}

function computeEndDate(trip: any): Date | null {
  if (!trip?.StartDate) return null;
  const d = new Date(trip.StartDate);
  if (isNaN(d.getTime())) return null;
  d.setDate(d.getDate() + (Number(trip?.NoOfNights) || 0));
  return d;
}
