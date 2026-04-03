import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddDefectChecklist } from './add-defect-checklist';

describe('AddDefectChecklist', () => {
  let component: AddDefectChecklist;
  let fixture: ComponentFixture<AddDefectChecklist>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddDefectChecklist]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddDefectChecklist);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
