import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VoidVendorInvoice } from './void-vendor-invoice';

describe('VoidVendorInvoice', () => {
  let component: VoidVendorInvoice;
  let fixture: ComponentFixture<VoidVendorInvoice>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VoidVendorInvoice]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VoidVendorInvoice);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
