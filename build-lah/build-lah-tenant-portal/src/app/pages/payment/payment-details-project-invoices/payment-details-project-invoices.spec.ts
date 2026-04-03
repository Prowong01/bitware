import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaymentDetailsProjectInvoices } from './payment-details-project-invoices';

describe('PaymentDetailsProjectInvoices', () => {
  let component: PaymentDetailsProjectInvoices;
  let fixture: ComponentFixture<PaymentDetailsProjectInvoices>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentDetailsProjectInvoices]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PaymentDetailsProjectInvoices);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
