import type { PdfBuildContext } from '../../quotation-pdf-engine';
import { buildSectionBanner } from '../../components/section-title.component';
import { transportGridLayout } from '../../helpers/layout';
import { formatTransportShortDate, formatActivityEntriesPax } from '../../helpers/formatter';
import { COLORS } from '../../theme/colors';

export function buildTransportSection(ctx: PdfBuildContext): any[] {
  if (ctx.removeTransportActivities) return [];

  const days = ctx.daySlots.filter(
    (d: any) => ctx.servicesForDay(d.dayNumber).length > 0 || ctx.activityGroupsForDay(d.dayNumber).length > 0,
  );
  if (!days.length) return [];

  const sectionTitle = ctx.sectionTitle?.('transport', 'Transportation and Activities') || 'Transportation and Activities';

  const body: any[][] = [
    [
      { text: 'Day', fontSize: 9.5, bold: true, color: COLORS.textPrimary },
      { text: 'Service', fontSize: 9.5, bold: true, color: COLORS.textPrimary },
      { text: '', fontSize: 9.5, bold: true, color: COLORS.textPrimary },
    ],
  ];

  for (const day of days) {
    const services = ctx.servicesForDay(day.dayNumber);
    const groups = ctx.activityGroupsForDay(day.dayNumber);

    const dayLines: Array<{ serviceCell: any; detailCell: any }> = [];

    for (const svc of services) {
      if (Number(svc.ServiceType) === 1) {
        const qty = Number(svc.Qty) || 1;
        const vehicleLabel = svc.VehicleTypeName ? `${qty}-${svc.VehicleTypeName}` : '';
        dayLines.push({
          serviceCell: {
            text: svc.IteneraryServiceName || svc.LocationName || ctx.serviceTitle(svc),
            fontSize: 9.5,
            color: COLORS.textPrimary,
            lineHeight: 1.3,
          },
          detailCell: { text: vehicleLabel, fontSize: 9.5, color: COLORS.textPrimary },
        });
      } else {
        const svcDetail = ctx.serviceDetail ? ctx.serviceDetail(svc) : '';
        dayLines.push({
          serviceCell: {
            text: svc.LocationName || svc.ActivityServiceName || ctx.serviceTitle(svc),
            fontSize: 9.5,
            color: COLORS.textPrimary,
          },
          detailCell: {
            stack: [
              { text: svc.ActivityServiceName || ctx.serviceSubtitle(svc), fontSize: 9.5, color: COLORS.textPrimary },
              ...(svcDetail ? [{ text: svcDetail, fontSize: 9, color: COLORS.textSecondary, margin: [0, 2, 0, 0] }] : []),
            ],
          },
        });
      }
    }

    for (const group of groups) {
      const paxText = formatActivityEntriesPax(group.entries);
      dayLines.push({
        serviceCell: {
          text: group.LocationName || group.ActivityServiceName || ctx.activityGroupTitle(group),
          fontSize: 9.5,
          color: COLORS.textPrimary,
        },
        detailCell: {
          stack: [
            { text: group.ActivityServiceName || ctx.activityGroupTitle(group), fontSize: 9.5, color: COLORS.textPrimary },
            ...(paxText ? [{ text: paxText, fontSize: 9, color: COLORS.textPrimary, margin: [0, 2, 0, 0] }] : []),
          ],
        },
      });
    }

    const dayLabelCell = {
      rowSpan: dayLines.length,
      stack: [
        { text: `${day.dayNumber}${ctx.ordinal(day.dayNumber)} Day`, fontSize: 9.5, bold: true, color: COLORS.textPrimary },
        { text: formatTransportShortDate(day.date), fontSize: 8, color: COLORS.textSecondary, margin: [0, 2, 0, 0] },
      ],
    };

    dayLines.forEach((line, idx) => {
      body.push([
        idx === 0 ? dayLabelCell : {},
        line.serviceCell,
        line.detailCell,
      ]);
    });
  }

  return [
    buildSectionBanner(sectionTitle, undefined, ctx.design?.colors, ctx.design?.bannerRadius),
    {
      table: {
        headerRows: 1,
        widths: [74, '*', 155],
        body,
        dontBreakRows: true,
      },
      layout: transportGridLayout,
      margin: [0, 0, 0, 16],
    },
  ];
}
