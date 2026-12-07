import type { PdfBuildContext } from '../../quotation-pdf-engine';
import { COLORS } from '../../theme/colors';
import { formatCommaLongDate, parseChildAges } from '../../helpers/formatter';

export function buildSummarySection(ctx: PdfBuildContext): any[] {
  const trip = ctx.tripInfo;
  const companyName = (ctx.companyName || '').trim();
  const adults = Number(trip?.NoOfAdults) || 0;
  const ages = parseChildAges(trip?.ChildrenAges);
  const childCount = Math.max(ages.length, Math.max((ctx.totalGuestCount || 0) - adults, 0));

  const paxLabel = childCount
    ? `${adults} Adults, ${childCount} Child${childCount > 1 ? 'ren' : ''}${ages.length ? ` (${ages.map(a => `${a}y`).join(', ')})` : ''}`
    : `${adults} Adults`;

  const nights = Number(trip?.NoOfNights) || 0;
  const days = nights + 1;
  const customIntro = (ctx.design?.copy?.introText || '').trim();

  const nodes: any[] = [
    { text: `Dear ${trip?.ContactName || 'Guest'},`, fontSize: 10.5, bold: true, color: COLORS.textPrimary, margin: [0, 6, 0, 12] },
  ];

  if (companyName) {
    nodes.push({
      text: [
        { text: 'Greetings from ', fontSize: 10, color: COLORS.textPrimary },
        { text: `${companyName}.`, fontSize: 10, bold: true, color: COLORS.textPrimary },
      ],
      margin: [0, 0, 0, 10],
    });
  }

  nodes.push(
    customIntro
      ? {
          text: customIntro,
          fontSize: 10,
          color: COLORS.textPrimary,
          lineHeight: 1.35,
          margin: [0, 0, 0, 22],
        }
      : {
          text: [
            { text: 'Our sales team has put up this ', fontSize: 10, color: COLORS.textPrimary },
            { text: 'Quote', fontSize: 10, bold: true, color: COLORS.textPrimary },
            { text: " regarding your upcoming trip. Please go through it and let's know if you would like any changes in any of the provided services. Contact details are provided at the end.", fontSize: 10, color: COLORS.textPrimary },
          ],
          lineHeight: 1.35,
          margin: [0, 0, 0, 22],
        },
    {
      columns: [
        {
          width: '40%',
          stack: [
            { text: 'DESTINATION', fontSize: 8.5, color: COLORS.textMuted, margin: [0, 0, 0, 4] },
            { text: trip?.DestinationName || '-', fontSize: 11, bold: true, color: COLORS.textPrimary },
          ],
        },
        {
          width: '32%',
          stack: [
            { text: 'START DATE', fontSize: 8.5, color: COLORS.textMuted, margin: [0, 0, 0, 4] },
            { text: formatCommaLongDate(trip?.StartDate), fontSize: 11, bold: true, color: COLORS.textPrimary },
          ],
        },
        {
          width: '28%',
          stack: [
            { text: 'DURATION', fontSize: 8.5, color: COLORS.textMuted, margin: [0, 0, 0, 4] },
            { text: `${nights} Nights  /  ${days} Days`, fontSize: 11, bold: true, color: COLORS.textPrimary },
          ],
        },
      ],
      columnGap: 12,
      margin: [0, 0, 0, 14],
    },
    {
      columns: [
        {
          width: '40%',
          stack: [
            { text: 'PAX', fontSize: 8.5, color: COLORS.textMuted, margin: [0, 0, 0, 4] },
            { text: paxLabel, fontSize: 11, bold: true, color: COLORS.textPrimary },
          ],
        },
        {
          width: '60%',
          stack: [
            { text: 'TRIP ID', fontSize: 8.5, color: COLORS.textMuted, margin: [0, 0, 0, 4] },
            { text: ctx.formatQuotationNo(trip?.QuotationNo), fontSize: 11, bold: true, color: COLORS.textPrimary },
          ],
        },
      ],
      columnGap: 12,
      margin: [0, 0, 0, 22],
    },
  );

  return nodes;
}
