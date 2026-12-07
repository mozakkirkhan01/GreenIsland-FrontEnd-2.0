import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { ToastrService } from 'ngx-toastr';
import { firstValueFrom } from 'rxjs';
import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';

import { AppService } from '../../utils/app.service';
import { ConstantData } from '../../utils/constant-data';
import { LocalService } from '../../utils/local.service';
import { Status } from '../../utils/enum';
import { LoadDataService } from '../../utils/load-data.service';
import { ActionModel, RequestModel, StaffLoginModel } from '../../utils/interface';
import { Progress } from '../../component/progress/progress';

import {
  PDF_FONT_FAMILIES,
  PdfFontDefinition,
  ensureCssPreviewFontsLoaded,
  ensurePdfMakeFont,
} from '../../agent/query-stepfour/pdf/theme/pdf-font-loader';
import {
  PdfBuilderConfig,
  PdfSectionItemConfig,
  createDefaultPdfBuilderConfig,
  mergePdfBuilderConfig,
  expandWatermarkPlaceholders,
} from '../../agent/query-stepfour/pdf/theme/theme.config';
import { QuotationPdfEngine } from '../../agent/query-stepfour/pdf/quotation-pdf-engine';
import { PdfImageLoader } from '../../agent/query-stepfour/pdf/helpers/image-loader';

const vfsData = (pdfFonts as any)?.pdfMake?.vfs ?? (pdfFonts as any)?.vfs ?? pdfFonts;
if (typeof (pdfMake as any).addVirtualFileSystem === 'function' && vfsData) {
  (pdfMake as any).addVirtualFileSystem(vfsData);
} else {
  (pdfMake as any).vfs = vfsData;
}

interface PdfPresetSwatch {
  key: string;
  label: string;
  colors: Partial<PdfBuilderConfig['colors']>;
}

const COLOR_SWATCHES: PdfPresetSwatch[] = [
  {
    key: 'greenisland',
    label: 'Green Island Classic',
    colors: {
      primary: '#2E3494',
      headerGreen: '#58B8A7',
      headerLime: '#9AC637',
      headerBlueWing: '#1A9CD2',
      footerBlueBar: '#349AD4',
      bannerGradStart: '#BFC4FA',
      bannerGradEnd: '#EFF1FE',
      bannerAccentBar: '#3538C8',
      badgeBg: '#E4E7FD',
      badgeBorder: '#7D84E0',
      badgeText: '#282E91',
      starColor: '#F3BA24',
    },
  },
  {
    key: 'terracotta',
    label: 'Sunset Terracotta',
    colors: {
      primary: '#9A3412',
      headerGreen: '#C2410C',
      headerLime: '#F59E0B',
      headerBlueWing: '#7C2D12',
      footerBlueBar: '#9A3412',
      bannerGradStart: '#FED7AA',
      bannerGradEnd: '#FFF7ED',
      bannerAccentBar: '#C2410C',
      badgeBg: '#FFEDD5',
      badgeBorder: '#FB923C',
      badgeText: '#9A3412',
      starColor: '#F59E0B',
    },
  },
  {
    key: 'teal',
    label: 'Ocean Teal Minimal',
    colors: {
      primary: '#0F766E',
      headerGreen: '#134E4A',
      headerLime: '#2DD4BF',
      headerBlueWing: '#0F766E',
      footerBlueBar: '#115E59',
      bannerGradStart: '#CCFBF1',
      bannerGradEnd: '#F0FDFA',
      bannerAccentBar: '#0F766E',
      badgeBg: '#F0FDFA',
      badgeBorder: '#2DD4BF',
      badgeText: '#0F766E',
      starColor: '#D97706',
    },
  },
];

@Component({
  selector: 'app-pdfbuilder',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    MatButtonModule,
    Progress,
  ],
  templateUrl: './pdfbuilder.html',
  styleUrl: './pdfbuilder.css',
})
export class Pdfbuilder implements OnInit {
  private service = inject(AppService);
  private localService = inject(LocalService);
  private loadData = inject(LoadDataService);
  private toastr = inject(ToastrService);
  private router = inject(Router);
  private readonly pdfEngine = new QuotationPdfEngine();
  private readonly pdfImages = new PdfImageLoader();

  dataLoading = signal(false);
  saving = signal(false);
  previewGenerating = signal(false);

  templateList = signal<any[]>([]);
  destinationList = signal<any[]>([]);
  companyProfile = signal<any | null>(null);
  bundledCoverUrl = signal<string | null>(null);
  bundledLogoUrl = signal<string | null>(null);

  action = signal<ActionModel>({
    CanCreate: true,
    CanEdit: true,
    CanDelete: true,
    MenuTitle: 'PDF Template Builder',
    ParentMenuTitle: 'Repository',
  } as ActionModel);

  StatusList = this.loadData.GetEnumList(Status);
  staffLogin: StaffLoginModel = {} as StaffLoginModel;

  // ── Record metadata ──────────────────────────────────────────
  pdfTemplateId = 0;
  templateName = 'Green Island Quotation Brochure';
  destinationId = 0;
  isDefault = true;
  status = 1;
  coverImagePath = '';
  coverImageDataUrl: string | null = null;
  pendingCoverUploadBase64: string | null = null;
  clearCoverImage = false;

  // ── Visual builder configuration (serialized as LayoutJson) ──
  config: PdfBuilderConfig = createDefaultPdfBuilderConfig();

  // ── UI State ─────────────────────────────────────────────────
  activeTab: 'fonts' | 'hotels' | 'cover' | 'colors' | 'sections' = 'fonts';
  previewPage: 1 | 2 | 3 | 4 | 5 | 6 = 1;

  fontSearch = '';
  fontDropdownOpen = true;
  readonly fontCatalog: PdfFontDefinition[] = PDF_FONT_FAMILIES;
  readonly colorSwatches = COLOR_SWATCHES;

  filteredFonts(): PdfFontDefinition[] {
    const q = this.fontSearch.trim().toLowerCase();
    if (!q) return this.fontCatalog;
    return this.fontCatalog.filter(f => f.label.toLowerCase().includes(q));
  }

  activeFontCss(): string {
    return this.fontCatalog.find(f => f.id === this.config.fontFamily)?.cssFallback || 'Roboto, Arial, sans-serif';
  }

  companyNameDisplay = computed(() => (this.companyProfile()?.CompanyName || 'Green Island Tours & Travels Pvt Ltd').trim());
  companyShortDisplay = computed(() => (this.companyProfile()?.ShortName || 'GREEN ISLAND').trim());
  companyPhoneDisplay = computed(() => {
    const c = this.companyProfile();
    if (!c) return '9933283487 | 9905361230';
    return [c.MobileNo, c.AlternateNo].filter(Boolean).join(' | ');
  });
  companyEmailDisplay = computed(() => (this.companyProfile()?.Email || 'santosh@greenisland.in').trim());
  companyWebsiteDisplay = computed(() => (this.companyProfile()?.Website || 'www.greenisland.in').trim());
  companyAddressDisplay = computed(() => {
    const c = this.companyProfile();
    if (!c) return 'Dollygunj, Port Blair, A & N Islands';
    return c.CompanyAddress || [c.CityName, c.StateName, c.PinCode].filter(Boolean).join(', ');
  });
  companyLocationDisplay = computed(() => {
    const c = this.companyProfile();
    if (!c) return 'Port Blair, Andaman & Nicobar';
    return [c.CityName, c.StateName].filter(Boolean).join(', ');
  });

  effectiveCoverPreviewUrl(): string | null {
    return this.coverImageDataUrl || this.bundledCoverUrl();
  }

  ngOnInit(): void {
    ensureCssPreviewFontsLoaded();
    this.staffLogin = this.localService.getEmployeeDetail();
    this.validiateMenu();
    this.loadInitialData();
  }

  private enc(data: object): RequestModel {
    return { request: this.localService.encrypt(JSON.stringify(data)).toString() };
  }

  validiateMenu(): void {
    const rawUrl = this.router.url.split('?')[0];
    const cleanUrl = rawUrl === '/admin/pdfbuilder' ? '/admin/pdf-template' : rawUrl;
    const obj = this.enc({ Url: cleanUrl, StaffLoginId: this.staffLogin.StaffLoginId });
    this.service.validiateMenu(obj).subscribe({
      next: (res: any) => {
        if (res?.Message === ConstantData.SuccessMessage && res.Action) {
          this.action.set(this.loadData.validiateMenu(res, this.toastr, this.router));
        }
      },
      error: () => { /* keep usable defaults if menu entry isn't linked yet */ },
    });
  }

  async loadInitialData(): Promise<void> {
    this.dataLoading.set(true);
    try {
      const [compRes, destRes, coverRes] = await Promise.all([
        firstValueFrom(this.service.getCompanyList(this.enc({ Status: 1 }))).catch(() => null),
        firstValueFrom(this.service.getDestinationList(this.enc({ Status: 1 }))).catch(() => null),
        this.pdfImages.loadCover(''),
      ]);

      const companies = (compRes as any)?.CompanyList ?? [];
      if (companies[0]) {
        this.companyProfile.set(companies[0]);
        const logoUrl = await this.pdfImages.loadCompanyLogo(
          ConstantData.getBaseUrl(),
          companies[0].LogoPNG,
          companies[0].Logo,
        );
        this.bundledLogoUrl.set(logoUrl);
      } else {
        this.bundledLogoUrl.set(await this.pdfImages.loadLogo());
      }

      this.destinationList.set((destRes as any)?.DestinationList ?? []);
      this.bundledCoverUrl.set(coverRes.dataUrl);

      await this.loadTemplateList(true);
    } finally {
      this.dataLoading.set(false);
    }
  }

  async loadTemplateList(loadDefaultIntoEditor = false): Promise<void> {
    try {
      const res: any = await firstValueFrom(
        this.service.getPdfTemplateList(this.enc({ DocumentType: 'Quotation', IncludeCoverDataUrl: true })),
      );
      if (res?.Message === ConstantData.SuccessMessage) {
        const list: any[] = res.TemplateList ?? [];
        this.templateList.set(list);
        if (loadDefaultIntoEditor && list.length) {
          const preferred = list.find(t => t.SchemaVersion >= 2 && t.IsDefault && t.Status === 1)
            || list.find(t => t.SchemaVersion >= 2 && t.Status === 1)
            || list.find(t => t.SchemaVersion >= 2);
          if (preferred) {
            this.editTemplate(preferred);
          }
        }
      } else if (res?.Message) {
        this.toastr.error(res.Message);
      }
    } catch {
      this.toastr.error('Failed to load PDF templates');
    }
  }

  newTemplate(): void {
    this.pdfTemplateId = 0;
    this.templateName = '';
    this.destinationId = 0;
    this.isDefault = this.templateList().filter(t => t.SchemaVersion >= 2).length === 0;
    this.status = 1;
    this.coverImagePath = '';
    this.coverImageDataUrl = null;
    this.pendingCoverUploadBase64 = null;
    this.clearCoverImage = false;
    this.config = createDefaultPdfBuilderConfig();
  }

  editTemplate(row: any): void {
    this.pdfTemplateId = Number(row.PdfTemplateId) || 0;
    this.templateName = row.TemplateName || 'Quotation PDF Template';
    this.destinationId = Number(row.DestinationId) || 0;
    this.isDefault = !!row.IsDefault;
    this.status = Number(row.Status) || 1;
    this.coverImagePath = row.CoverImagePath || '';
    this.coverImageDataUrl = row.CoverImageDataUrl || null;
    this.pendingCoverUploadBase64 = null;
    this.clearCoverImage = false;
    this.config = mergePdfBuilderConfig(row.LayoutJson);
  }

  onCoverFileSelected(event: any): void {
    const file: File | undefined = event?.target?.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type)) {
      this.toastr.error('Invalid file format. Please choose JPG or PNG.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      this.toastr.error('Cover image must be under 3 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e: any) => {
      const dataUrl = String(e.target?.result || '');
      const idx = dataUrl.indexOf('base64,');
      if (idx < 0) return;
      this.coverImageDataUrl = dataUrl;
      this.pendingCoverUploadBase64 = dataUrl;
      this.clearCoverImage = false;
      this.config.cover.mode = 'photo-hero';
      this.previewPage = 1;
    };
    reader.readAsDataURL(file);
  }

  removeUploadedCover(): void {
    this.coverImageDataUrl = null;
    this.pendingCoverUploadBase64 = null;
    this.coverImagePath = '';
    this.clearCoverImage = true;
    this.config.cover.mode = 'poster';
  }

  selectFont(fontId: string): void {
    this.config.fontFamily = fontId;
    this.fontDropdownOpen = true;
  }

  applySwatch(swatch: PdfPresetSwatch): void {
    this.config.colors = { ...this.config.colors, ...swatch.colors };
  }

  onHotelTitleChange(newTitle: string): void {
    this.config.hotels.title = newTitle;
    const hSec = this.config.sections.find(s => s.key === 'hotels');
    if (hSec) hSec.title = newTitle;
  }

  onSectionTitleChange(sec: PdfSectionItemConfig): void {
    if (sec.key === 'hotels') {
      this.config.hotels.title = sec.title;
    }
  }

  moveSection(index: number, delta: -1 | 1): void {
    const target = index + delta;
    if (target < 0 || target >= this.config.sections.length) return;
    const copy = [...this.config.sections];
    const tmp = copy[index];
    copy[index] = copy[target];
    copy[target] = tmp;
    this.config.sections = copy;
  }

  sectionVisible(key: string): boolean {
    return this.config.sections.find(s => s.key === key)?.visible !== false;
  }

  sectionHeading(key: string, fallback: string): string {
    return this.config.sections.find(s => s.key === key)?.title || fallback;
  }

  orderedPreviewPairKeys(): ('hotels' | 'transport')[] {
    return this.config.sections
      .filter(s => s.visible && (s.key === 'hotels' || s.key === 'transport'))
      .map(s => s.key as 'hotels' | 'transport');
  }

  bannerGradientCss(): string {
    return `linear-gradient(90deg, ${this.config.colors.bannerGradStart} 0%, ${this.config.colors.bannerGradEnd} 100%)`;
  }

  watermarkPreviewText(): string {
    const custom = (this.config.watermark.text || '').trim();
    if (custom) {
      return expandWatermarkPlaceholders(custom, this.companyNameDisplay(), '0004321');
    }
    return `${this.companyNameDisplay()} • Trip# 0004321`;
  }

  async saveTemplate(): Promise<void> {
    if (!this.templateName.trim()) {
      this.toastr.error('Please enter a Template Name.');
      return;
    }

    this.saving.set(true);
    try {
      const payload = this.enc({
        PdfTemplateId: this.pdfTemplateId,
        TemplateName: this.templateName.trim(),
        DocumentType: 'Quotation',
        DestinationId: Number(this.destinationId) || null,
        LayoutJson: JSON.stringify({ ...this.config, schemaVersion: 2 }),
        SchemaVersion: 2,
        IsDefault: this.isDefault,
        Status: this.status,
        CoverImageBase64: this.pendingCoverUploadBase64,
        ClearCoverImage: this.clearCoverImage,
        CreatedBy: this.staffLogin.StaffLoginId,
        UpdatedBy: this.staffLogin.StaffLoginId,
        StaffLoginId: this.staffLogin.StaffLoginId,
      });

      const res: any = await firstValueFrom(this.service.savePdfTemplate(payload));
      if (res?.Message === ConstantData.SuccessMessage) {
        this.toastr.success(this.pdfTemplateId > 0 ? 'PDF template updated!' : 'PDF template saved!');
        this.pdfTemplateId = Number(res.PdfTemplateId) || this.pdfTemplateId;
        this.coverImagePath = res.CoverImagePath || '';
        if (res.CoverImageDataUrl) this.coverImageDataUrl = res.CoverImageDataUrl;
        this.pendingCoverUploadBase64 = null;
        this.clearCoverImage = false;
        await this.loadTemplateList(false);
      } else {
        this.toastr.error(res?.Message || 'Failed to save PDF template');
      }
    } catch {
      this.toastr.error('Error while saving PDF template');
    } finally {
      this.saving.set(false);
    }
  }

  async makeDefault(row: any): Promise<void> {
    this.dataLoading.set(true);
    try {
      const res: any = await firstValueFrom(
        this.service.setDefaultPdfTemplate(this.enc({
          PdfTemplateId: row.PdfTemplateId,
          UpdatedBy: this.staffLogin.StaffLoginId,
          StaffLoginId: this.staffLogin.StaffLoginId,
        })),
      );
      if (res?.Message === ConstantData.SuccessMessage) {
        this.toastr.success(`"${row.TemplateName}" set as default.`);
        if (this.pdfTemplateId === row.PdfTemplateId) this.isDefault = true;
        await this.loadTemplateList(false);
      } else {
        this.toastr.error(res?.Message || 'Could not set default template');
      }
    } catch {
      this.toastr.error('Error setting default template');
    } finally {
      this.dataLoading.set(false);
    }
  }

  async deleteTemplate(row: any): Promise<void> {
    if (!confirm(`Delete PDF template "${row.TemplateName}"?`)) return;
    this.dataLoading.set(true);
    try {
      const res: any = await firstValueFrom(
        this.service.deletePdfTemplate(this.enc({ PdfTemplateId: row.PdfTemplateId })),
      );
      if (res?.Message === ConstantData.SuccessMessage) {
        this.toastr.success('PDF template deleted');
        if (this.pdfTemplateId === row.PdfTemplateId) {
          this.newTemplate();
        }
        await this.loadTemplateList(false);
      } else {
        this.toastr.error(res?.Message || 'Failed to delete template');
      }
    } catch {
      this.toastr.error('Error deleting template');
    } finally {
      this.dataLoading.set(false);
    }
  }

  /**
   * Generates a real downloadable sample PDF using the currently edited configuration
   * so admins can inspect exact vector output, fonts, cover page, and hotel card styles.
   */
  async downloadSamplePdf(): Promise<void> {
    this.previewGenerating.set(true);
    try {
      const [resolvedFontFamily, sampleHotelImage] = await Promise.all([
        ensurePdfMakeFont(pdfMake, this.config.fontFamily),
        this.config.hotels.cardStyle === 'image-text'
          ? this.createSampleHotelThumbnailDataUrl()
          : Promise.resolve(null),
      ]);

      const start = new Date(2026, 9, 5);
      const company = this.companyProfile();
      const docDef = this.pdfEngine.build({
        tripInfo: {
          QuotationNo: 4321169,
          ContactName: 'Ms. Megha',
          DestinationName: 'Andaman and Nicobar Islands',
          StartDate: start.toISOString(),
          NoOfNights: 4,
          NoOfAdults: 2,
          ChildrenAges: JSON.stringify([6, 4]),
          SalesPersonName: 'Ms. Akansha',
        },
        quoteHeader: { GstPercent: 5 },
        pricing: { GstEnabled: true, PricingStrategy: 'Per Person' },
        packageTypes: [{ QuotePackageTypeId: 1, PackageTypeName: 'Deluxe Package' }],
        hotelsByPackage: () => [
          {
            QuoteHotelId: 1,
            QuotePackageTypeId: 1,
            NightNumber: 1,
            HotelId: 999,
            StayDate: new Date(2026, 9, 5).toISOString(),
            HotelName: 'Tilar Siro Andamans',
            LocationName: 'Havelock',
            HotelCategoryName: '5*',
            RoomTypeName: 'Garden Facing Room',
            NoOfRooms: 1,
            PaxPerRoom: 2,
            CWEB: 1,
            MealPlan: 'Breakfast (CP)',
          },
          {
            QuoteHotelId: 1,
            QuotePackageTypeId: 1,
            NightNumber: 2,
            HotelId: 999,
            StayDate: new Date(2026, 9, 6).toISOString(),
            HotelName: 'Tilar Siro Andamans',
            LocationName: 'Havelock',
            HotelCategoryName: '5*',
            RoomTypeName: 'Garden Facing Room',
            NoOfRooms: 1,
            PaxPerRoom: 2,
            CWEB: 1,
            MealPlan: 'Breakfast (CP)',
          },
        ],
        similarHotels: [{ ParentQuoteHotelId: 1, HotelName: 'Sea Shell Resort' }],
        specialInclusions: [],
        hasSimilarHotels: (id: number) => id === 1,
        daySlots: [
          { dayNumber: 1, date: new Date(2026, 9, 5) },
          { dayNumber: 2, date: new Date(2026, 9, 6) },
        ],
        servicesForDay: (day: number) =>
          day === 1
            ? [{ ServiceType: 1, IteneraryServiceName: 'Port Blair Arrival - Transfer to Havelock', VehicleTypeName: 'Innova Crysta', Qty: 1 }]
            : [{ ServiceType: 1, IteneraryServiceName: 'Havelock - Elephant Beach Excursion', VehicleTypeName: 'Innova Crysta', Qty: 1 }],
        activityGroupsForDay: (day: number) =>
          day === 1
            ? [{ LocationName: 'Port Blair to Havelock', ActivityServiceName: 'Nautika Ferry: Luxury', entries: [{ PaxType: 'Adult', Qty: 2 }] }]
            : [],
        activityGroupTitle: (g: any) => `${g.LocationName} - ${g.ActivityServiceName}`,
        serviceTitle: (s: any) => s.IteneraryServiceName || '',
        serviceSubtitle: () => '',
        serviceBreakdown: () => '',
        paxSummary: () => '2 Pax + 1 Child with Extra Bed/Mattress',
        daySchedule: (d: number) => ({ title: d === 1 ? 'Port Blair Arrival - Transfer to Havelock' : 'Havelock - Elephant Beach', intro: '', sections: [] }),
        rawDaySchedule: (d: number) =>
          d === 1
            ? '<p>On arrival at Port Blair airport, our representative will escort you to Haddo jetty for Havelock.</p>'
            : '<p>After breakfast, proceed to Elephant Beach for water activities and return smoothly.</p>',
        inclusions: ['Accommodation in well-appointed rooms.', 'Exclusive AC vehicle for all transfers.'],
        exclusions: ['Airfare / Train fare.', 'Personal expenses, tips and laundry.'],
        inclusionText: (i: any) => String(i),
        exclusionText: (e: any) => String(e),
        terms: ['<p>Above is a tentative quotation; rooms are subject to availability at confirmation.</p>'],
        hasTerms: true,
        termHtml: (t: any) => String(t),
        packageQuotePrice: () => 140100,
        packageGrandTotal: () => 140100,
        packageCostPrice: () => 115000,
        guestCategoryTotals: () => [
          { label: 'Per Person (Double Sharing)', count: 2, paxLabel: 'Pax', amount: 58400 },
          { label: 'Per Child with Extra Bed/Mattress', count: 1, paxLabel: '1 Child (6y)', amount: 23300 },
        ],
        isOverallPricing: () => false,
        pricingSnapshots: [],
        packageSummaries: [],
        isGstIncluded: () => true,
        durationLabel: '5D, 4N',
        totalGuestCount: 3,
        formatCurrency: (n: number) => new Intl.NumberFormat('en-IN').format(Math.round(n)),
        formatQuotationNo: (n: any) => String(n).padStart(7, '0'),
        ordinal: (n: number) => (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'),
        formatDateShort: (v: any) => new Date(v).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
        formatDateLong: (v: any) => new Date(v).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }),
        removeTransportActivities: false,
        removeItinerary: false,
        removeTerms: false,
        hideTotalPrice: false,
        coverImage: this.effectiveCoverPreviewUrl(),
        coverIsPoster: !this.coverImageDataUrl && this.config.cover.mode === 'poster',
        logoImage: this.bundledLogoUrl(),
        sanitizeHtml: (html: string) => html,
        salesPersonPhone: '+91-9531935812',
        companyName: company?.CompanyName || this.companyNameDisplay(),
        companyShortName: company?.ShortName || this.companyShortDisplay(),
        companyPhone: this.companyPhoneDisplay(),
        companyEmail: this.companyEmailDisplay(),
        companyWebsite: this.companyWebsiteDisplay(),
        companyAddress: this.companyAddressDisplay(),
        companyCity: company?.CityName || 'Port Blair',
        companyState: company?.StateName || 'Andaman & Nicobar',
        defaultHotelImage: sampleHotelImage,
        builderConfig: this.config,
        resolvedFontFamily,
      });

      pdfMake.createPdf(docDef).download(`${(this.templateName || 'Sample-Quotation').replace(/[^a-z0-9-_]+/gi, '-')}.pdf`);
    } catch (err) {
      console.error('Sample PDF preview error:', err);
      this.toastr.error('Could not generate sample PDF');
    } finally {
      this.previewGenerating.set(false);
    }
  }

  private async createSampleHotelThumbnailDataUrl(): Promise<string | null> {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 240;
    canvas.height = 180;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const grad = ctx.createLinearGradient(0, 0, 240, 180);
    grad.addColorStop(0, '#0f766e');
    grad.addColorStop(0.55, '#14b8a6');
    grad.addColorStop(1, '#fde68a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 240, 180);
    ctx.fillStyle = 'rgba(15,23,42,0.45)';
    ctx.fillRect(0, 130, 240, 50);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('Hotel Photo', 72, 160);
    return canvas.toDataURL('image/png');
  }
}
