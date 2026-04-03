import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaymentDetailsDashboard } from './payment-details-dashboard';

describe('PaymentDetailsDashboard', () => {
  let component: PaymentDetailsDashboard;
  let fixture: ComponentFixture<PaymentDetailsDashboard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentDetailsDashboard]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PaymentDetailsDashboard);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
