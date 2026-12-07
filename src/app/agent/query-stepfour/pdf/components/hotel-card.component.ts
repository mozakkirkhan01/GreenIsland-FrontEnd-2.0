import { COLORS } from '../theme/colors';
import { borderedBoxLayout } from '../helpers/layout';
import { CONTENT_WIDTH } from '../theme/spacing';
import { buildStarRatingSvgRow } from '../theme/icons';
import { PdfPaletteConfig } from '../theme/theme.config';

export interface HotelCardData {
  nightOrdinals: string[];
  locationName: string;
  checkInDate: string;
  hotelName: string;
  starRating: number;
  categoryLabel?: string;
  roomsText: string;
  paxText: string;
  mealPlanText: string;
  similarHotels?: string[];
  addSimilarWord?: boolean;
  similarLabel?: string;
  cardStyle?: 'image-text' | 'text-only';
  imagePosition?: 'right' | 'left' | 'top';
  hotelImage?: string | null;
  colors?: Partial<PdfPaletteConfig>;
}

function buildNightPill(ord: string, badgeBg: string, badgeBorder: string, badgeText: string): any {
  return {
    width: 'auto',
    table: {
      widths: ['auto'],
      body: [[
        {
          text: ord,
          fontSize: 10,
          bold: true,
          color: badgeText,
        },
      ]],
    },
    layout: {
      hLineWidth: () => 0.75,
      vLineWidth: () => 0.75,
      hLineColor: () => badgeBorder,
      vLineColor: () => badgeBorder,
      fillColor: () => badgeBg,
      paddingLeft: () => 6,
      paddingRight: () => 6,
      paddingTop: () => 2,
      paddingBottom: () => 2,
    },
  };
}

export function buildHotelCard(data: HotelCardData): any {
  const primary = data.colors?.primary || COLORS.primary;
  const badgeBg = data.colors?.badgeBg || COLORS.badgeBg;
  const badgeBorder = data.colors?.badgeBorder || COLORS.badgeBorder;
  const badgeText = data.colors?.badgeText || COLORS.badgeText;
  const starColor = data.colors?.starColor || COLORS.starColor;

  const nightsWord = data.nightOrdinals.length > 1 ? 'Nights' : 'Night';
  const displayHotelName = data.addSimilarWord && data.hotelName && !/\/\s*similar\b/i.test(data.hotelName)
    ? `${data.hotelName} / Similar`
    : data.hotelName;

  const topHeaderCols = [
    ...data.nightOrdinals.map(ord => buildNightPill(ord, badgeBg, badgeBorder, badgeText)),
    {
      width: '*',
      text: [
        { text: `${nightsWord} at `, fontSize: 10.5, color: COLORS.textPrimary },
        { text: data.locationName || '', fontSize: 11, bold: true, color: COLORS.textPrimary },
      ],
      margin: [2, 2, 0, 0],
    },
  ];

  const textStack: any[] = [
    { columns: topHeaderCols, columnGap: 5, margin: [0, 0, 0, 4] },
    { text: data.checkInDate, fontSize: 8.5, color: COLORS.textSecondary, margin: [0, 0, 0, 8] },
    { text: displayHotelName, fontSize: 12.5, bold: true, color: primary, margin: [0, 0, 0, 3] },
  ];

  if (data.starRating > 0) {
    textStack.push({ ...buildStarRatingSvgRow(data.starRating, 5, 10, starColor), margin: [0, 0, 0, 10] });
  } else if (data.categoryLabel) {
    textStack.push({ text: data.categoryLabel, fontSize: 8.5, color: COLORS.textSecondary, margin: [0, 0, 0, 8] });
  } else {
    textStack.push({ text: '', margin: [0, 0, 0, 4] });
  }

  textStack.push({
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
    textStack.push(
      { text: data.similarLabel || 'Similar Options', fontSize: 9.5, bold: true, color: primary, margin: [0, 12, 0, 3] },
      { text: data.similarHotels.join(' / '), fontSize: 10, bold: true, color: COLORS.textPrimary },
    );
  }

  const showImage = data.cardStyle === 'image-text' && !!data.hotelImage;
  const imgPos = data.imagePosition || 'right';
  let cellContent: any;

  if (!showImage) {
    cellContent = { stack: textStack, margin: [14, 12, 14, 12] };
  } else if (imgPos === 'top') {
    cellContent = {
      stack: [
        {
          image: data.hotelImage,
          fit: [CONTENT_WIDTH - 40, 105],
          alignment: 'center',
          margin: [0, 0, 0, 10],
        },
        ...textStack,
      ],
      margin: [14, 12, 14, 12],
    };
  } else {
    const imageCol = {
      width: 112,
      image: data.hotelImage,
      fit: [108, 86],
      margin: [0, 2, 0, 0],
    };
    const infoCol = { width: '*', stack: textStack };
    cellContent = {
      columns: imgPos === 'left' ? [imageCol, infoCol] : [infoCol, imageCol],
      columnGap: 14,
      margin: [14, 12, 14, 12],
    };
  }

  return {
    table: {
      widths: ['*'],
      body: [[cellContent]],
    },
    layout: borderedBoxLayout,
    unbreakable: true,
    margin: [0, 0, 0, 14],
  };
}
