import { COLORS } from '../theme/colors';
import { ThemeConfig } from '../theme/theme.config';
import { svgPhone, svgMail, svgPin } from '../theme/icons';

export interface FooterData {
  companyName?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  state?: string;
  theme?: ThemeConfig;
}

export function buildFooter(data: FooterData, currentPage: number): any {
  if (currentPage === 1) return null; // Page 1 cover renders its own bottom contact strip

  const phone = data.phone || '';
  const email = data.email || '';
  const address = data.address || '';

  const locationSummary = [data.city, data.state].filter(Boolean).join(', ');
  const barText = locationSummary
    ? `Head Office : ${locationSummary}`
    : (data.companyName || '');

  return {
    margin: [0, 3, 0, 0],
    stack: [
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
      ...(barText ? [{
        table: {
          widths: ['*'],
          body: [[
            {
              text: barText,
              fontSize: 8.5,
              color: COLORS.textOnDark,
              alignment: 'center',
              fillColor: COLORS.footerBlueBar,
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
      }] : []),
    ],
  };
}
