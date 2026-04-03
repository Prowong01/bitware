import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VendorInvoiceDetails } from './vendor-invoice-details';

describe('VendorInvoiceDetails', () => {
  let component: VendorInvoiceDetails;
  let fixture: ComponentFixture<VendorInvoiceDetails>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VendorInvoiceDetails]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VendorInvoiceDetails);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
