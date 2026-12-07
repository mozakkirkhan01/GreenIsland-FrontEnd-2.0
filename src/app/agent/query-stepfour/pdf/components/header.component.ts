import { COLORS } from '../theme/colors';
import { ThemeConfig, PdfBuilderConfig } from '../theme/theme.config';
import { svgGlobe } from '../theme/icons';

export interface HeaderData {
  shortName: string;
  logoImage: string | null;
  website?: string;
  theme?: ThemeConfig;
  design?: PdfBuilderConfig;
}

export function buildHeader(data: HeaderData, currentPage: number): any {
  if (currentPage === 1) return null; // Page 1 cover has full-bleed hero layout

  const brandTitle = (data.shortName || '').toUpperCase();
  const webUrl = data.website || '';
  const palette = data.design?.colors;
  const headerGreen = palette?.headerGreen || COLORS.headerGreenMid;
  const headerLime = palette?.headerLime || COLORS.headerLimeTrim;
  const headerBlue = palette?.headerBlueWing || COLORS.headerBlueWing;
  const primary = palette?.primary || COLORS.primary;
  const style = data.design?.headerStyle || 'chevron';

  if (style === 'minimal') {
    const minimalItems: any[] = [
      {
        absolutePosition: { x: 0, y: 0 },
        canvas: [
          { type: 'rect', x: 0, y: 0, w: 595.28, h: 42, color: '#FFFFFF' },
          { type: 'rect', x: 0, y: 40, w: 595.28, h: 2.5, color: headerGreen },
        ],
      },
    ];

    if (data.logoImage) {
      minimalItems.push({
        absolutePosition: { x: 24, y: 4 },
        image: data.logoImage,
        fit: [115, 34],
      });
    }

    if (brandTitle) {
      minimalItems.push({
        absolutePosition: { x: 165, y: 12 },
        width: 265,
        text: brandTitle,
        fontSize: 14.5,
        bold: true,
        color: primary,
        alignment: 'center',
        characterSpacing: 0.7,
      });
    }

    if (webUrl) {
      minimalItems.push({
        absolutePosition: { x: 438, y: 14 },
        width: 136,
        columns: [
          { width: '*', text: '' },
          { width: 10, ...svgGlobe(headerBlue, 8.5), margin: [0, 1, 2, 0] },
          { width: 'auto', text: webUrl, fontSize: 8, bold: true, color: headerBlue },
        ],
        columnGap: 2,
      });
    }

    return { stack: minimalItems };
  }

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
      color: headerLime,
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
      color: headerGreen,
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
      color: headerBlue,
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
      lineColor: headerLime,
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
