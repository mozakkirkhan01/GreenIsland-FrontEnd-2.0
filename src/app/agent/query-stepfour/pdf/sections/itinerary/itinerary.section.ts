import type { PdfBuildContext } from '../../quotation-pdf-engine';
import { buildSectionBanner } from '../../components/section-title.component';
import { buildItineraryCard } from '../../components/itinerary-card.component';
import { richTextToPdfMake, decodeHtmlEntities } from '../../helpers/html-to-pdfmake';
import { formatItineraryFullDate } from '../../helpers/formatter';
import { COLORS } from '../../theme/colors';

export function buildItinerarySection(ctx: PdfBuildContext): any[] {
  if (ctx.removeItinerary) return [];

  const days = ctx.daySlots.filter((d: any) => {
    const raw = ctx.rawDaySchedule(d.dayNumber);
    const sched = ctx.daySchedule(d.dayNumber);
    return (!!raw && raw.trim().length > 0) || !!sched?.title;
  });
  if (!days.length) return [];

  const sectionTitle = ctx.sectionTitle?.('itinerary', 'Day Wise Itinerary') || 'Day Wise Itinerary';
  const bodyFontSize = ctx.design?.baseFontSize || 9.5;
  const out: any[] = [
    buildSectionBanner(sectionTitle, undefined, ctx.design?.colors, ctx.design?.bannerRadius),
  ];

  for (const day of days) {
    const sched = ctx.daySchedule(day.dayNumber);
    const rawHtml = ctx.rawDaySchedule(day.dayNumber) || '';
    const bodyContent = richTextToPdfMake(rawHtml, ctx.sanitizeHtml);

    const styledBody = bodyContent.map(node => ({
      fontSize: bodyFontSize,
      color: COLORS.textPrimary,
      lineHeight: 1.35,
      ...node,
    }));

    const includedItems = ctx.removeTransportActivities
      ? []
      : ctx.activityGroupsForDay(day.dayNumber)
          .map((g: any) => decodeHtmlEntities(ctx.activityGroupTitle(g), 2))
          .filter(Boolean);

    out.push(...buildItineraryCard({
      dayNumber: day.dayNumber,
      ordinalSuffix: ctx.ordinal(day.dayNumber),
      dateLabel: formatItineraryFullDate(day.date),
      title: decodeHtmlEntities(sched?.title || '', 2),
      bodyContent: styledBody,
      includedItems,
      colors: ctx.design?.colors,
    }));
  }

  return out;
}
