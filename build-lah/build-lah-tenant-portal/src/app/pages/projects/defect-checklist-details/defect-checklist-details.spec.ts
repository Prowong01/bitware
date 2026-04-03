import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DefectChecklistDetails } from './defect-checklist-details';

describe('DefectChecklistDetails', () => {
  let component: DefectChecklistDetails;
  let fixture: ComponentFixture<DefectChecklistDetails>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DefectChecklistDetails]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DefectChecklistDetails);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
