import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaymentVendorPayment } from './payment-vendor-payment';

describe('PaymentVendorPayment', () => {
  let component: PaymentVendorPayment;
  let fixture: ComponentFixture<PaymentVendorPayment>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentVendorPayment]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PaymentVendorPayment);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
