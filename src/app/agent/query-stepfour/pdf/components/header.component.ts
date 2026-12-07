import { COLORS } from '../theme/colors';
import { ThemeConfig, PdfBuilderConfig } from '../theme/theme.config';
import { svgGlobe, svgGlobeBadge } from '../theme/icons';

export interface HeaderData {
  shortName: string;
  logoImage: string | null;
  website?: string;
  theme?: ThemeConfig;
  design?: PdfBuilderConfig;
}

function parseHexRgb(hex: string): [number, number, number] | null {
  const clean = (hex || '').trim().replace(/^#/, '');
  const full = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
}

function mixHex(hexA: string, hexB: string, weightB: number): string {
  const a = parseHexRgb(hexA);
  const b = parseHexRgb(hexB);
  if (!a || !b) return hexA;
  const w = Math.max(0, Math.min(1, weightB));
  const r = Math.round(a[0] * (1 - w) + b[0] * w);
  const g = Math.round(a[1] * (1 - w) + b[1] * w);
  const bl = Math.round(a[2] * (1 - w) + b[2] * w);
  return `#${((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1)}`;
}

function buildSmallCapsRuns(text: string): any[] {
  return String(text || '')
    .trim()
    .split(/(\s+)/)
    .filter(Boolean)
    .flatMap(tok => {
      if (/^\s+$/.test(tok)) return [{ text: tok, fontSize: 12.5 }];
      if (tok.length === 1) return [{ text: tok, fontSize: 16 }];
      return [
        { text: tok[0], fontSize: 16 },
        { text: tok.slice(1), fontSize: 12.5 },
      ];
    });
}

function buildChevronRibbonSvg(headerGreen: string, headerLime: string, headerBlue: string): string {
  const greenMid = mixHex(headerGreen, headerLime, 0.52);
  const greenBorder = mixHex(greenMid, '#1E293B', 0.22);
  const blueLeftLight = mixHex(headerBlue, '#FFFFFF', 0.22);
  const blueRightDark = mixHex(headerBlue, '#0F172A', 0.14);
  const blueLowerLight = mixHex(headerBlue, '#FFFFFF', 0.56);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="595.28" height="46" viewBox="0 0 595.28 46">
  <defs>
    <linearGradient id="giHeaderGreen" x1="0%" y1="50%" x2="100%" y2="50%">
      <stop offset="0%" stop-color="${headerGreen}" />
      <stop offset="52%" stop-color="${greenMid}" />
      <stop offset="100%" stop-color="${headerLime}" />
    </linearGradient>
    <linearGradient id="giHeaderBlueLeft" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${blueLeftLight}" />
      <stop offset="100%" stop-color="${headerBlue}" />
    </linearGradient>
    <linearGradient id="giHeaderBlueRight" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${headerBlue}" />
      <stop offset="100%" stop-color="${blueRightDark}" />
    </linearGradient>
  </defs>
  <polygon points="0,10 13.2,10 13.2,44 173,44 159,34.4 475,34.4 503,25.2 560,25.2 595.28,9.8 0,9.8" fill="#CBD5E1" opacity="0.45" />
  <rect x="0" y="8.4" width="15" height="24.4" fill="url(#giHeaderBlueLeft)" />
  <polygon points="414,22 506,22 475,32.8 414,32.8" fill="${blueLowerLight}" />
  <polygon points="442,8.4 595.28,8.4 560,23.8 426,23.8" fill="url(#giHeaderBlueRight)" />
  <polygon points="138,8.4 454,8.4 416,32.8 138,32.8" fill="url(#giHeaderGreen)" />
  <line x1="138" y1="32.8" x2="416" y2="32.8" stroke="${greenBorder}" stroke-width="0.6" />
  <line x1="416" y1="32.8" x2="454" y2="8.4" stroke="${greenBorder}" stroke-width="0.7" />
  <polygon points="13.2,0 174,0 140.5,20.6 174,42.5 13.2,42.5" fill="#FFFFFF" />
  <polyline points="174,0 13.2,0 13.2,42.5 174,42.5" fill="none" stroke="${blueLeftLight}" stroke-width="0.75" stroke-linejoin="round" />
  <polyline points="174,0 140.5,20.6 174,42.5" fill="none" stroke="${headerLime}" stroke-width="1.05" stroke-linejoin="round" stroke-linecap="round" />
</svg>`;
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
        columns: [
          {
            width: 265,
            text: brandTitle,
            fontSize: 14.5,
            bold: true,
            color: primary,
            alignment: 'center',
            characterSpacing: 0.7,
          },
        ],
      });
    }

    if (webUrl) {
      minimalItems.push({
        absolutePosition: { x: 438, y: 14 },
        columns: [
          {
            width: 136,
            columns: [
              { width: '*', text: '' },
              { width: 10, ...svgGlobe(headerBlue, 8.5), margin: [0, 1, 2, 0] },
              { width: 'auto', text: webUrl, fontSize: 8, bold: true, color: headerBlue },
            ],
            columnGap: 2,
          },
        ],
      });
    }

    return { stack: minimalItems };
  }

  // A4 width = 595.28pt. Left blue tab + gradient chevron center ribbon + dual blue right wings + white notched logo box.
  const ribbonSvg = buildChevronRibbonSvg(headerGreen, headerLime, headerBlue);
  const titleShadowColor = mixHex(mixHex(headerGreen, headerLime, 0.5), '#0F172A', 0.48);

  const items: any[] = [
    {
      absolutePosition: { x: 0, y: 0 },
      svg: ribbonSvg,
      width: 595.28,
    },
  ];

  if (data.logoImage) {
    items.push({
      absolutePosition: { x: 22, y: 3.5 },
      image: data.logoImage,
      fit: [118, 35],
    });
  }

  if (brandTitle) {
    const titleRuns = buildSmallCapsRuns(brandTitle);
    items.push(
      {
        absolutePosition: { x: 168.6, y: 11.4 },
        columns: [
          {
            width: 256,
            text: titleRuns,
            color: titleShadowColor,
            alignment: 'center',
            characterSpacing: 0.7,
          },
        ],
      },
      {
        absolutePosition: { x: 168, y: 10.8 },
        columns: [
          {
            width: 256,
            text: titleRuns,
            color: COLORS.textOnDark,
            alignment: 'center',
            characterSpacing: 0.7,
          },
        ],
      },
    );
  }

  if (webUrl) {
    items.push({
      absolutePosition: { x: 446, y: 10.8 },
      columns: [
        {
          width: 118,
          columns: [
            { width: '*', text: '' },
            { width: 10, ...svgGlobeBadge('#FFFFFF', '#1E293B', 10), margin: [0, 0.5, 2, 0] },
            { width: 'auto', text: webUrl, fontSize: 7.8, color: COLORS.textOnDark },
          ],
          columnGap: 2,
        },
      ],
    });
  }

  return { stack: items };
}
