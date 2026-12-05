import { COLORS } from '../theme/colors';

export interface ItineraryCardData {
  dayNumber: number;
  ordinalSuffix: string;     // e.g. "st", "nd", "rd"
  dateLabel: string;         // e.g. "Monday 5th October, 2026"
  title: string;
  bodyContent: any[];
  includedItems?: string[];
}

function buildDaySquareBadge(dayNumber: number, ordinalSuffix: string): any {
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
            color: COLORS.badgeBg,
            lineColor: COLORS.badgeBorder,
            lineWidth: 0.75,
          },
        ],
      },
      {
        width: 42,
        stack: [
          { text: `${dayNumber}${ordinalSuffix}`, fontSize: 13, bold: true, color: COLORS.badgeText, alignment: 'center' },
          { text: 'Day', fontSize: 8.5, color: COLORS.badgeText, alignment: 'center', margin: [0, 1, 0, 0] },
        ],
        margin: [0, 6, 14, 0],
      },
    ],
  };
}

function buildPlusBadge(): any {
  return {
    width: 56,
    stack: [
      {
        relativePosition: { x: 16, y: 2 },
        canvas: [
          {
            type: 'rect',
            x: 0,
            y: 0,
            w: 24,
            h: 24,
            r: 3,
            color: COLORS.badgeBg,
            lineColor: COLORS.badgeBorder,
            lineWidth: 0.75,
          },
        ],
      },
      {
        text: '+',
        fontSize: 14,
        color: COLORS.badgeText,
        alignment: 'center',
        width: 24,
        margin: [16, 4.5, 0, 0],
      },
    ],
  };
}

export function buildItineraryCard(data: ItineraryCardData): any[] {
  const nodes: any[] = [];
  const firstNode = data.bodyContent[0];
  const includeFirstInHeader = Boolean(firstNode && !firstNode.ul && !firstNode.ol && !firstNode.table);
  const remainingBody = includeFirstInHeader ? data.bodyContent.slice(1) : data.bodyContent;
  const endMargin = data.includedItems?.length ? 8 : 16;

  // Header row (badge + date + title + opening paragraph) stays together so the Day badge never splits across pages.
  nodes.push({
    unbreakable: true,
    columns: [
      buildDaySquareBadge(data.dayNumber, data.ordinalSuffix),
      {
        width: '*',
        stack: [
          { text: data.dateLabel, fontSize: 8.5, bold: true, color: COLORS.textPrimary, margin: [0, 0, 0, 3] },
          { text: data.title, fontSize: 12.5, bold: true, color: COLORS.primary, margin: [0, 0, 0, 6] },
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
          buildPlusBadge(),
          {
            width: '*',
            stack: [
              { text: data.dateLabel, fontSize: 8, color: COLORS.textSecondary, margin: [0, 1, 0, 2] },
              { text: item, fontSize: 11, bold: true, color: COLORS.primary },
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
