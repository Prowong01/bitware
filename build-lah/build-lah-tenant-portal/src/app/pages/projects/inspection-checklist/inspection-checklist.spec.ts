import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InspectionChecklist } from './inspection-checklist';

describe('InspectionChecklist', () => {
  let component: InspectionChecklist;
  let fixture: ComponentFixture<InspectionChecklist>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InspectionChecklist]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InspectionChecklist);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
