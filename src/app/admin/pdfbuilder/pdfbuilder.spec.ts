import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { ToastrService } from 'ngx-toastr';

import { Pdfbuilder } from './pdfbuilder';
import { AppService } from '../../utils/app.service';
import { LocalService } from '../../utils/local.service';
import { LoadDataService } from '../../utils/load-data.service';

describe('Pdfbuilder', () => {
  let component: Pdfbuilder;
  let fixture: ComponentFixture<Pdfbuilder>;

  beforeEach(async () => {
    const appServiceStub = {
      validiateMenu: () => of({ Message: 'Success', Action: { CanCreate: true, CanEdit: true, CanDelete: true } }),
      getCompanyList: () => of({ Message: 'Success', CompanyList: [] }),
      getDestinationList: () => of({ Message: 'Success', DestinationList: [] }),
      getPdfTemplateList: () => of({ Message: 'Success', PdfTemplateList: [] }),
      savePdfTemplate: () => of({ Message: 'Success', PdfTemplateId: 1 }),
      setDefaultPdfTemplate: () => of({ Message: 'Success' }),
      deletePdfTemplate: () => of({ Message: 'Success' }),
    };

    const localServiceStub = {
      getEmployeeDetail: () => ({ StaffLoginId: 1 }),
      encrypt: (v: string) => v,
    };

    const loadDataStub = {
      GetEnumList: () => [{ Key: 1, Value: 'Active' }],
      validiateMenu: (res: any) => res.Action,
    };

    const toastrStub = {
      success: () => {},
      error: () => {},
      warning: () => {},
      info: () => {},
    };

    await TestBed.configureTestingModule({
      imports: [Pdfbuilder],
      providers: [
        provideRouter([]),
        { provide: AppService, useValue: appServiceStub },
        { provide: LocalService, useValue: localServiceStub },
        { provide: LoadDataService, useValue: loadDataStub },
        { provide: ToastrService, useValue: toastrStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Pdfbuilder);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create with all 16 font options and hotel preview controls', () => {
    expect(component).toBeTruthy();
    expect(component.fontCatalog.length).toBe(16);
    expect(component.config.hotels.cardStyle).toBe('image-text');
    expect(component.config.hotels.imagePosition).toBe('right');
  });
});
