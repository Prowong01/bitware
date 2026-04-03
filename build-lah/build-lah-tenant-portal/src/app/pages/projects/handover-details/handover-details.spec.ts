import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HandoverDetails } from './handover-details';

describe('HandoverDetails', () => {
  let component: HandoverDetails;
  let fixture: ComponentFixture<HandoverDetails>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HandoverDetails]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HandoverDetails);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
