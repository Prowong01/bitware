import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddInspectionChecklist } from './add-inspection-checklist';

describe('AddInspectionChecklist', () => {
  let component: AddInspectionChecklist;
  let fixture: ComponentFixture<AddInspectionChecklist>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddInspectionChecklist]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddInspectionChecklist);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
