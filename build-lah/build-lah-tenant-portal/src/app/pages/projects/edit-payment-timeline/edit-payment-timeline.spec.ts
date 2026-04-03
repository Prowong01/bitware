import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditPaymentTimeline } from './edit-payment-timeline';

describe('EditPaymentTimeline', () => {
  let component: EditPaymentTimeline;
  let fixture: ComponentFixture<EditPaymentTimeline>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditPaymentTimeline]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EditPaymentTimeline);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
