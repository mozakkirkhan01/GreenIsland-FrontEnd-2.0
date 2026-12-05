import { COLORS } from '../theme/colors';
import { CONTENT_WIDTH } from '../theme/spacing';

export interface SectionTitleData {
  title: string;
  subtitle?: string;
}

export function buildSectionBanner(titleOrData: string | SectionTitleData, subtitle?: string): any {
  const data: SectionTitleData = typeof titleOrData === 'string'
    ? { title: titleOrData, subtitle }
    : titleOrData;

  const bannerHeight = 32;
  const contentStack: any[] = [
    {
      margin: [0, 6, 0, data.subtitle ? 4 : 14],
      stack: [
        {
          relativePosition: { x: 0, y: 0 },
          canvas: [
            {
              type: 'rect',
              x: 0,
              y: 0,
              w: CONTENT_WIDTH,
              h: bannerHeight,
              r: 4,
              linearGradient: [COLORS.bannerGradStart, COLORS.bannerGradEnd],
            },
            {
              type: 'rect',
              x: 0,
              y: 0,
              w: 5,
              h: bannerHeight,
              r: 2,
              color: COLORS.bannerAccentBar,
            },
          ],
        },
        {
          text: data.title,
          fontSize: 13.5,
          bold: true,
          color: COLORS.primary,
          margin: [18, 8, 12, 8],
        },
      ],
    },
  ];

  if (data.subtitle) {
    contentStack.push({
      text: data.subtitle,
      fontSize: 10,
      bold: true,
      color: COLORS.primary,
      margin: [4, 0, 0, 10],
    });
  }

  return contentStack.length === 1 ? contentStack[0] : { stack: contentStack };
}

export { buildSectionBanner as buildSectionTitle };

export function buildSubTitle(text: string): any {
  return {
    text,
    fontSize: 11,
    bold: true,
    color: COLORS.primary,
    margin: [2, 6, 0, 8],
  };
}
