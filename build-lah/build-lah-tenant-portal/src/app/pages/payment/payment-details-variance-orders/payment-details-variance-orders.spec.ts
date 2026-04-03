import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaymentDetailsVarianceOrders } from './payment-details-variance-orders';

describe('PaymentDetailsVarianceOrders', () => {
  let component: PaymentDetailsVarianceOrders;
  let fixture: ComponentFixture<PaymentDetailsVarianceOrders>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentDetailsVarianceOrders]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PaymentDetailsVarianceOrders);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
