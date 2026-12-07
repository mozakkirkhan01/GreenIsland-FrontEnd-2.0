import { COLORS } from '../theme/colors';
import { CONTENT_WIDTH } from '../theme/spacing';
import { PdfPaletteConfig } from '../theme/theme.config';

export interface SectionTitleData {
  title: string;
  subtitle?: string;
  colors?: Partial<PdfPaletteConfig>;
  radius?: number;
}

export function buildSectionBanner(
  titleOrData: string | SectionTitleData,
  subtitle?: string,
  colors?: Partial<PdfPaletteConfig>,
  radius?: number,
): any {
  const data: SectionTitleData = typeof titleOrData === 'string'
    ? { title: titleOrData, subtitle, colors, radius }
    : titleOrData;

  const gradStart = data.colors?.bannerGradStart || COLORS.bannerGradStart;
  const gradEnd = data.colors?.bannerGradEnd || COLORS.bannerGradEnd;
  const accentBar = data.colors?.bannerAccentBar || COLORS.bannerAccentBar;
  const primary = data.colors?.primary || COLORS.primary;
  const r = data.radius != null ? data.radius : 4;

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
              r,
              linearGradient: [gradStart, gradEnd],
            },
            {
              type: 'rect',
              x: 0,
              y: 0,
              w: 5,
              h: bannerHeight,
              r: Math.min(r, 2),
              color: accentBar,
            },
          ],
        },
        {
          text: data.title,
          fontSize: 13.5,
          bold: true,
          color: primary,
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
      color: primary,
      margin: [4, 0, 0, 10],
    });
  }

  return contentStack.length === 1 ? contentStack[0] : { stack: contentStack };
}

export { buildSectionBanner as buildSectionTitle };

export function buildSubTitle(text: string, color?: string): any {
  return {
    text,
    fontSize: 11,
    bold: true,
    color: color || COLORS.primary,
    margin: [2, 6, 0, 8],
  };
}
