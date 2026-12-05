import type { PdfBuildContext } from '../../quotation-pdf-engine';
import { buildSectionBanner } from '../../components/section-title.component';
import { buildItineraryCard } from '../../components/itinerary-card.component';
import { htmlToPdfMake, markdownFallbackToPdfMake, looksLikeHtml } from '../../helpers/html-to-pdfmake';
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

  const out: any[] = [buildSectionBanner('Day Wise Itinerary')];

  for (const day of days) {
    const sched = ctx.daySchedule(day.dayNumber);
    const rawHtml = ctx.rawDaySchedule(day.dayNumber) || '';
    const sanitized = rawHtml ? ctx.sanitizeHtml(rawHtml) : '';

    const bodyContent = sanitized
      ? (looksLikeHtml(sanitized)
          ? htmlToPdfMake(sanitized)
          : markdownFallbackToPdfMake(sanitized))
      : [];

    const styledBody = bodyContent.map(node => ({
      fontSize: 9.5,
      color: COLORS.textPrimary,
      lineHeight: 1.35,
      ...node,
    }));

    const includedItems = ctx.removeTransportActivities
      ? []
      : ctx.activityGroupsForDay(day.dayNumber)
          .map((g: any) => ctx.activityGroupTitle(g))
          .filter(Boolean);

    out.push(...buildItineraryCard({
      dayNumber: day.dayNumber,
      ordinalSuffix: ctx.ordinal(day.dayNumber),
      dateLabel: formatItineraryFullDate(day.date),
      title: sched?.title || '',
      bodyContent: styledBody,
      includedItems,
    }));
  }

  return out;
}
