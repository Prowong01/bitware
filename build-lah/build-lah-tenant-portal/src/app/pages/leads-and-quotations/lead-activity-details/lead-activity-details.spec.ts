import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LeadActivityDetails } from './lead-activity-details';

describe('LeadActivityDetails', () => {
  let component: LeadActivityDetails;
  let fixture: ComponentFixture<LeadActivityDetails>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LeadActivityDetails]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LeadActivityDetails);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
