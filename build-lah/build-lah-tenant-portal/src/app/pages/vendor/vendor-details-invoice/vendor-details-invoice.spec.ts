import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VendorDetailsInvoice } from './vendor-details-invoice';

describe('VendorDetailsInvoice', () => {
  let component: VendorDetailsInvoice;
  let fixture: ComponentFixture<VendorDetailsInvoice>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VendorDetailsInvoice]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VendorDetailsInvoice);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
