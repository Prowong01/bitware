import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaymentDetailsVendorInvoices } from './payment-details-vendor-invoices';

describe('PaymentDetailsVendorInvoices', () => {
  let component: PaymentDetailsVendorInvoices;
  let fixture: ComponentFixture<PaymentDetailsVendorInvoices>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentDetailsVendorInvoices]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PaymentDetailsVendorInvoices);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
