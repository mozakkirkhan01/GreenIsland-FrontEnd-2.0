/** Central spacing scale. Import SPACING wherever a margin/padding tuple is needed. */
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
  giant: 48,
};

// Left/Right 32pt => 531.28pt usable width on A4 (595.28 x 841.89).
// Top 62pt clears the ribbon header; Bottom 60pt clears contact strip + azure footer bar.
export const PAGE_MARGINS: [number, number, number, number] = [32, 62, 32, 60];
export const CONTENT_WIDTH = 531.28;
