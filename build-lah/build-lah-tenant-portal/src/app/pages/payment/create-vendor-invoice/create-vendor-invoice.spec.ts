import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateVendorInvoice } from './create-vendor-invoice';

describe('CreateVendorInvoice', () => {
  let component: CreateVendorInvoice;
  let fixture: ComponentFixture<CreateVendorInvoice>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateVendorInvoice]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CreateVendorInvoice);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
