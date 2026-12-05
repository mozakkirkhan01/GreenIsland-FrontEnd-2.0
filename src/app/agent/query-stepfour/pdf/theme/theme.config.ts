/**
 * Company branding configuration.
 * Keep agency defaults empty — all company name, short name, phone, email,
 * website, and address fields are populated dynamically from the Company master
 * (/admin/company -> Company/CompanyList API) at PDF generation time.
 */

export interface BranchOffice {
  label: string;
  city: string;
}

export interface AgencyConfig {
  name: string;
  shortName: string;
  website: string;
  phone: string;
  email: string;
  headOffice: string;
  city: string;
  state: string;
  pinCode: string;
  branchOffices: BranchOffice[];
}

export interface WatermarkConfig {
  enabled: boolean;
  fontSize: number;
  opacity: number;
  angle: number;
}

export interface ThemeConfig {
  agency: AgencyConfig;
  watermark: WatermarkConfig;
}

export const THEME_CONFIG: ThemeConfig = {
  agency: {
    name: '',
    shortName: '',
    website: '',
    phone: '',
    email: '',
    headOffice: '',
    city: '',
    state: '',
    pinCode: '',
    branchOffices: [],
  },
  watermark: {
    enabled: true,
    fontSize: 9.5,
    opacity: 0.06,
    angle: -28,
  },
};

export interface ThemeConfigOverride {
  agency?: Partial<AgencyConfig>;
  watermark?: Partial<WatermarkConfig>;
}

export function mergeThemeConfig(override?: ThemeConfigOverride | null): ThemeConfig {
  if (!override) return THEME_CONFIG;
  return {
    agency: { ...THEME_CONFIG.agency, ...override.agency },
    watermark: { ...THEME_CONFIG.watermark, ...override.watermark },
  };
}
