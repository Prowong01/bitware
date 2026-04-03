import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaymentDetailsQuotation } from './payment-details-quotation';

describe('PaymentDetailsQuotation', () => {
  let component: PaymentDetailsQuotation;
  let fixture: ComponentFixture<PaymentDetailsQuotation>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentDetailsQuotation]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PaymentDetailsQuotation);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
