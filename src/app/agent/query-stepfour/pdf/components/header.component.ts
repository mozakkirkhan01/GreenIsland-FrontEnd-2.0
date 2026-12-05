import { COLORS } from '../theme/colors';
import { ThemeConfig } from '../theme/theme.config';
import { svgGlobe } from '../theme/icons';

export interface HeaderData {
  shortName: string;
  logoImage: string | null;
  website?: string;
  theme?: ThemeConfig;
}

export function buildHeader(data: HeaderData, currentPage: number): any {
  if (currentPage === 1) return null; // Page 1 cover has full-bleed hero layout

  const brandTitle = (data.shortName || '').toUpperCase();
  const webUrl = data.website || '';

  // A4 width = 595.28pt. White logo backing + chevron green center ribbon + lime trim + right blue wing.
  const ribbonCanvas: any[] = [
    {
      type: 'polyline',
      closePath: true,
      points: [
        { x: 0, y: 0 },
        { x: 140, y: 0 },
        { x: 162, y: 21 },
        { x: 140, y: 41 },
        { x: 0, y: 41 },
      ],
      color: '#FFFFFF',
    },
    {
      type: 'polyline',
      closePath: true,
      points: [
        { x: 138, y: 4 },
        { x: 472, y: 4 },
        { x: 432, y: 41 },
        { x: 138, y: 41 },
      ],
      color: COLORS.headerLimeTrim,
    },
    {
      type: 'polyline',
      closePath: true,
      points: [
        { x: 140, y: 5 },
        { x: 458, y: 5 },
        { x: 424, y: 37 },
        { x: 140, y: 37 },
        { x: 162, y: 21 },
      ],
      color: COLORS.headerGreenMid,
    },
    {
      type: 'polyline',
      closePath: true,
      points: [
        { x: 468, y: 5 },
        { x: 595.28, y: 5 },
        { x: 595.28, y: 29 },
        { x: 440, y: 29 },
      ],
      color: COLORS.headerBlueWing,
    },
    {
      type: 'polyline',
      closePath: false,
      points: [
        { x: 140, y: 5 },
        { x: 162, y: 21 },
        { x: 140, y: 37 },
      ],
      lineWidth: 1.5,
      lineColor: COLORS.headerLimeTrim,
    },
  ];

  const items: any[] = [
    {
      absolutePosition: { x: 0, y: 0 },
      canvas: ribbonCanvas,
    },
  ];

  if (data.logoImage) {
    items.push({
      absolutePosition: { x: 24, y: 5 },
      image: data.logoImage,
      fit: [115, 34],
    });
  }

  if (brandTitle) {
    items.push(
      {
        absolutePosition: { x: 168, y: 12.6 },
        width: 262,
        text: brandTitle,
        fontSize: 16,
        bold: true,
        color: '#465E34',
        alignment: 'center',
        characterSpacing: 0.8,
      },
      {
        absolutePosition: { x: 167.5, y: 12 },
        width: 262,
        text: brandTitle,
        fontSize: 16,
        bold: true,
        color: COLORS.textOnDark,
        alignment: 'center',
        characterSpacing: 0.8,
      },
    );
  }

  if (webUrl) {
    items.push({
      absolutePosition: { x: 454, y: 12 },
      width: 126,
      columns: [
        { width: '*', text: '' },
        { width: 10, ...svgGlobe(COLORS.textOnDark, 8.5), margin: [0, 1, 2, 0] },
        { width: 'auto', text: webUrl, fontSize: 8, bold: true, color: COLORS.textOnDark },
      ],
      columnGap: 2,
    });
  }

  return { stack: items };
}
