import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Pdfbuilder } from './pdfbuilder';

describe('Pdfbuilder', () => {
  let component: Pdfbuilder;
  let fixture: ComponentFixture<Pdfbuilder>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Pdfbuilder],
    }).compileComponents();

    fixture = TestBed.createComponent(Pdfbuilder);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
