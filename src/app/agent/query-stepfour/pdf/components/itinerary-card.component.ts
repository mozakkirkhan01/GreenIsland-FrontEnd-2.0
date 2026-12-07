import { COLORS } from '../theme/colors';
import { PdfPaletteConfig } from '../theme/theme.config';

export interface ItineraryCardData {
  dayNumber: number;
  ordinalSuffix: string;
  dateLabel: string;
  title: string;
  bodyContent: any[];
  includedItems?: string[];
  colors?: Partial<PdfPaletteConfig>;
}

function buildDaySquareBadge(dayNumber: number, ordinalSuffix: string, badgeBg: string, badgeBorder: string, badgeText: string): any {
  return {
    width: 56,
    stack: [
      {
        relativePosition: { x: 0, y: 0 },
        canvas: [
          {
            type: 'rect',
            x: 0,
            y: 0,
            w: 42,
            h: 40,
            r: 4,
            color: badgeBg,
            lineColor: badgeBorder,
            lineWidth: 0.75,
          },
        ],
      },
      {
        width: 42,
        stack: [
          { text: `${dayNumber}${ordinalSuffix}`, fontSize: 13, bold: true, color: badgeText, alignment: 'center' },
          { text: 'Day', fontSize: 8.5, color: badgeText, alignment: 'center', margin: [0, 1, 0, 0] },
        ],
        margin: [0, 6, 14, 0],
      },
    ],
  };
}

function buildPlusBadge(badgeBg: string, badgeBorder: string, badgeText: string): any {
  // Draw both the rounded square and centered '+' as vector shapes in one canvas
  // so font baseline/stack-width differences never shift '+' off-center.
  return {
    width: 56,
    canvas: [
      {
        type: 'rect',
        x: 16,
        y: 2,
        w: 24,
        h: 24,
        r: 3,
        color: badgeBg,
        lineColor: badgeBorder,
        lineWidth: 0.75,
      },
      {
        type: 'line',
        x1: 24.5,
        y1: 14,
        x2: 31.5,
        y2: 14,
        lineWidth: 1.25,
        lineColor: badgeText,
      },
      {
        type: 'line',
        x1: 28,
        y1: 10.5,
        x2: 28,
        y2: 17.5,
        lineWidth: 1.25,
        lineColor: badgeText,
      },
    ],
  };
}

export function buildItineraryCard(data: ItineraryCardData): any[] {
  const primary = data.colors?.primary || COLORS.primary;
  const badgeBg = data.colors?.badgeBg || COLORS.badgeBg;
  const badgeBorder = data.colors?.badgeBorder || COLORS.badgeBorder;
  const badgeText = data.colors?.badgeText || COLORS.badgeText;

  const nodes: any[] = [];
  const firstNode = data.bodyContent[0];
  const includeFirstInHeader = Boolean(firstNode && !firstNode.ul && !firstNode.ol && !firstNode.table);
  const remainingBody = includeFirstInHeader ? data.bodyContent.slice(1) : data.bodyContent;
  const endMargin = data.includedItems?.length ? 8 : 16;

  // Header row (badge + date + title + opening paragraph) stays together so the Day badge never splits across pages.
  nodes.push({
    unbreakable: true,
    columns: [
      buildDaySquareBadge(data.dayNumber, data.ordinalSuffix, badgeBg, badgeBorder, badgeText),
      {
        width: '*',
        stack: [
          { text: data.dateLabel, fontSize: 8.5, bold: true, color: COLORS.textPrimary, margin: [0, 0, 0, 3] },
          { text: data.title, fontSize: 12.5, bold: true, color: primary, margin: [0, 0, 0, 6] },
          ...(includeFirstInHeader ? [firstNode] : []),
        ],
      },
    ],
    columnGap: 10,
    margin: [0, 2, 0, remainingBody.length ? 2 : endMargin],
  });

  // Remaining day body paragraphs/lists flow naturally across page breaks aligned under the header column.
  if (remainingBody.length) {
    nodes.push({
      columns: [
        { width: 56, text: '' },
        { width: '*', stack: remainingBody },
      ],
      columnGap: 10,
      margin: [0, 0, 0, endMargin],
    });
  }

  // '+' activity/ferry callout rows below the day block
  if (data.includedItems?.length) {
    data.includedItems.forEach((item, idx) => {
      nodes.push({
        unbreakable: true,
        columns: [
          buildPlusBadge(badgeBg, badgeBorder, badgeText),
          {
            width: '*',
            stack: [
              { text: data.dateLabel, fontSize: 8, color: COLORS.textSecondary, margin: [0, 1, 0, 2] },
              { text: item, fontSize: 11, bold: true, color: primary },
            ],
          },
        ],
        columnGap: 10,
        margin: [0, 2, 0, idx === data.includedItems!.length - 1 ? 16 : 8],
      });
    });
  }

  return nodes;
}
