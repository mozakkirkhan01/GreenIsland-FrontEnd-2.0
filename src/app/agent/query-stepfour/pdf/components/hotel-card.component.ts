import { COLORS } from '../theme/colors';
import { borderedBoxLayout } from '../helpers/layout';
import { buildStarRatingSvgRow } from '../theme/icons';

export interface HotelCardData {
  nightOrdinals: string[];   // e.g. ["1st", "2nd", "3rd"]
  locationName: string;      // e.g. "Havelock"
  checkInDate: string;       // e.g. "Check-in on 5th October"
  hotelName: string;
  starRating: number;
  categoryLabel?: string;
  roomsText: string;         // e.g. "1 Garden Facing Room"
  paxText: string;           // e.g. "2 Pax + 1 Child with Extra Bed/Mattress"
  mealPlanText: string;      // e.g. "Breakfast"
  similarHotels?: string[];
}

function buildNightPill(ord: string): any {
  return {
    width: 'auto',
    table: {
      widths: ['auto'],
      body: [[
        {
          text: ord,
          fontSize: 10,
          bold: true,
          color: COLORS.badgeText,
        },
      ]],
    },
    layout: {
      hLineWidth: () => 0.75,
      vLineWidth: () => 0.75,
      hLineColor: () => COLORS.badgeBorder,
      vLineColor: () => COLORS.badgeBorder,
      fillColor: () => COLORS.badgeBg,
      paddingLeft: () => 6,
      paddingRight: () => 6,
      paddingTop: () => 2,
      paddingBottom: () => 2,
    },
  };
}

export function buildHotelCard(data: HotelCardData): any {
  const nightsWord = data.nightOrdinals.length > 1 ? 'Nights' : 'Night';

  const topHeaderCols = [
    ...data.nightOrdinals.map(ord => buildNightPill(ord)),
    {
      width: '*',
      text: [
        { text: `${nightsWord} at `, fontSize: 10.5, color: COLORS.textPrimary },
        { text: data.locationName || '', fontSize: 11, bold: true, color: COLORS.textPrimary },
      ],
      margin: [2, 2, 0, 0],
    },
  ];

  const cardBody: any[] = [
    { columns: topHeaderCols, columnGap: 5, margin: [0, 0, 0, 4] },
    { text: data.checkInDate, fontSize: 8.5, color: COLORS.textSecondary, margin: [0, 0, 0, 8] },
    { text: data.hotelName, fontSize: 12.5, bold: true, color: COLORS.primary, margin: [0, 0, 0, 3] },
  ];

  if (data.starRating > 0) {
    cardBody.push({ ...buildStarRatingSvgRow(data.starRating, 5, 10), margin: [0, 0, 0, 10] });
  } else if (data.categoryLabel) {
    cardBody.push({ text: data.categoryLabel, fontSize: 8.5, color: COLORS.textSecondary, margin: [0, 0, 0, 8] });
  } else {
    cardBody.push({ text: '', margin: [0, 0, 0, 4] });
  }

  cardBody.push({
    columns: [
      {
        width: '50%',
        stack: [
          { text: 'ROOMS', fontSize: 7.5, color: COLORS.textMuted, margin: [0, 0, 0, 3] },
          { text: data.roomsText || '-', fontSize: 9.5, bold: true, color: COLORS.textPrimary, margin: [0, 0, 0, 2] },
          ...(data.paxText ? [{ text: data.paxText, fontSize: 8.5, color: COLORS.textSecondary }] : []),
        ],
      },
      {
        width: '50%',
        stack: [
          { text: 'MEAL PLAN', fontSize: 7.5, color: COLORS.textMuted, margin: [0, 0, 0, 3] },
          { text: data.mealPlanText || '-', fontSize: 9.5, bold: true, color: COLORS.textPrimary },
        ],
      },
    ],
    columnGap: 16,
  });

  if (data.similarHotels?.length) {
    cardBody.push(
      { text: 'Similar Options', fontSize: 9.5, bold: true, color: COLORS.primary, margin: [0, 12, 0, 3] },
      { text: data.similarHotels.join(' / '), fontSize: 10, bold: true, color: COLORS.textPrimary },
    );
  }

  return {
    table: {
      widths: ['*'],
      body: [[{ stack: cardBody, margin: [14, 12, 14, 12] }]],
    },
    layout: borderedBoxLayout,
    unbreakable: true,
    margin: [0, 0, 0, 14],
  };
}
