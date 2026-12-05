/** Central typographic scale — font sizes only; pdfMake styles compose these with COLORS. */
export const TYPE = {
  display: 28,
  h1: 22,
  h2: 14,
  h3: 13,
  h4: 11.5,
  body: 9.5,
  caption: 8.5,
  label: 8,
  small: 7.5,
};

export function tracked(text: string): string {
  return text.toUpperCase().split('').join('\u200a');
}
