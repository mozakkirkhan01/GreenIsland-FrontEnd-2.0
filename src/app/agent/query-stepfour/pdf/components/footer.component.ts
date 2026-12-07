import { COLORS } from '../theme/colors';
import { ThemeConfig, PdfBuilderConfig } from '../theme/theme.config';
import { svgPhone, svgMail, svgPin } from '../theme/icons';

export interface FooterData {
  companyName?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  state?: string;
  theme?: ThemeConfig;
  design?: PdfBuilderConfig;
}

export function buildFooter(data: FooterData, currentPage: number): any {
  if (currentPage === 1) return null; // Page 1 cover renders its own bottom contact strip

  const phone = data.phone || '';
  const email = data.email || '';
  const address = data.address || '';
  const prefix = (data.design?.footerPrefix ?? 'Head Office :').trim();
  const blueBar = data.design?.colors?.footerBlueBar || COLORS.footerBlueBar;
  const compactMode = data.design?.footerMode === 'compact';

  const locationSummary = [data.city, data.state].filter(Boolean).join(', ');
  const barText = locationSummary
    ? `${prefix ? `${prefix} ` : ''}${locationSummary}`
    : (data.companyName || '');

  const stack: any[] = [];

  if (!compactMode) {
    stack.push(
      {
        canvas: [{ type: 'line', x1: 20, y1: 0, x2: 575.28, y2: 0, lineWidth: 0.5, lineColor: COLORS.borderLight }],
        margin: [0, 0, 0, 4],
      },
      {
        margin: [22, 0, 22, 5],
        columns: [
          ...(phone ? [{
            width: 'auto',
            columns: [
              { width: 9, ...svgPhone('#111827', 7.2), margin: [0, 1, 3, 0] },
              { width: 'auto', text: phone, fontSize: 7.2, lineHeight: 1.05, color: COLORS.textPrimary },
            ],
            margin: [0, 0, 10, 0],
          }] : []),
          ...(email ? [{
            width: 'auto',
            columns: [
              { width: 9, ...svgMail('#111827', 7.2), margin: [0, 1, 3, 0] },
              { width: 'auto', text: email, fontSize: 7.2, lineHeight: 1.05, color: COLORS.textPrimary },
            ],
            margin: [0, 0, 10, 0],
          }] : []),
          ...(address ? [{
            width: '*',
            columns: [
              { width: 9, ...svgPin('#111827', 7.2), margin: [0, 1, 3, 0] },
              { width: '*', text: address, fontSize: 7.2, lineHeight: 1.05, color: COLORS.textPrimary },
            ],
          }] : []),
        ],
      },
    );
  }

  if (barText) {
    stack.push({
      table: {
        widths: ['*'],
        body: [[
          {
            text: barText,
            fontSize: 8.5,
            color: COLORS.textOnDark,
            alignment: 'center',
            fillColor: blueBar,
            border: [false, false, false, false],
          },
        ]],
      },
      layout: {
        defaultBorder: false,
        paddingLeft: () => 10,
        paddingRight: () => 10,
        paddingTop: () => 4,
        paddingBottom: () => 5,
      },
    });
  }

  return {
    margin: [0, compactMode ? 24 : 3, 0, 0],
    stack,
  };
}
