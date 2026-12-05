import { COLORS } from '../theme/colors';

/** Crisp hairline bordered box used for Hotel cards & Special Inclusions */
export const borderedBoxLayout = {
  hLineWidth: () => 0.75,
  vLineWidth: () => 0.75,
  hLineColor: () => COLORS.border,
  vLineColor: () => COLORS.border,
  paddingLeft: () => 0,
  paddingRight: () => 0,
  paddingTop: () => 0,
  paddingBottom: () => 0,
};

/** Page 2 Quote Price table layout: outer border + subtle header rule */
export const quotePriceTableLayout = {
  hLineWidth: (i: number, node: any) => (i === 0 || i === 1 || i === node.table.body.length ? 0.75 : 0.5),
  vLineWidth: (i: number, node: any) => (i === 0 || i === node.table.widths.length ? 0.75 : 0),
  hLineColor: (i: number) => (i === 1 ? COLORS.borderLight : COLORS.border),
  vLineColor: () => COLORS.border,
  fillColor: (rowIndex: number) => (rowIndex === 0 ? '#F9FAFB' : '#FFFFFF'),
  paddingLeft: () => 12,
  paddingRight: () => 12,
  paddingTop: (rowIndex: number) => (rowIndex === 0 ? 8 : 12),
  paddingBottom: (rowIndex: number) => (rowIndex === 0 ? 8 : 12),
};

/** Page 3-4 Transportation and Activities bordered table */
export const transportGridLayout = {
  hLineWidth: () => 0.6,
  vLineWidth: () => 0.6,
  hLineColor: () => COLORS.borderLight,
  vLineColor: () => COLORS.borderLight,
  fillColor: (rowIndex: number) => (rowIndex === 0 ? COLORS.bgLight : null),
  paddingLeft: () => 10,
  paddingRight: () => 10,
  paddingTop: () => 7,
  paddingBottom: () => 7,
};

// Compatibility exports for auxiliary components in pdf/components/*
export const cardLayout = borderedBoxLayout;

export const elevatedCardLayout = {
  ...cardLayout,
  hLineWidth: () => 1,
  vLineWidth: () => 1,
  hLineColor: () => COLORS.borderStrong,
  vLineColor: () => COLORS.borderStrong,
};

export const fillOnlyLayout = {
  hLineWidth: () => 0,
  vLineWidth: () => 0,
  paddingLeft: () => 0,
  paddingRight: () => 0,
  paddingTop: () => 0,
  paddingBottom: () => 0,
};

export function zebraLayout(headerColor = COLORS.primary) {
  return {
    hLineWidth: (i: number) => (i === 0 ? 0 : 0.5),
    vLineWidth: () => 0,
    hLineColor: () => COLORS.border,
    fillColor: (rowIndex: number) => (rowIndex === 0 ? headerColor : rowIndex % 2 === 0 ? COLORS.bgLight : null),
    paddingLeft: () => 10,
    paddingRight: () => 10,
    paddingTop: () => 7,
    paddingBottom: () => 7,
  };
}

export function accentBarCell(color: string): any {
  return { text: '', fillColor: color, border: [false, false, false, false] };
}

export function inset(content: any, percent: number): any {
  const side = Math.max(0, (100 - percent) / 2);
  if (side === 0) return content;
  return {
    columns: [
      { width: `${side}%`, text: '' },
      { width: `${percent}%`, ...content },
      { width: `${side}%`, text: '' },
    ],
  };
}

export const accentBarLayout = {
  hLineWidth: () => 0,
  vLineWidth: () => 0,
  paddingLeft: (i: number) => (i === 0 ? 0 : 12),
  paddingRight: (i: number) => (i === 0 ? 0 : 12),
  paddingTop: () => 10,
  paddingBottom: () => 10,
};
