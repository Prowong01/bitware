import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VoidVendorPayment } from './void-vendor-payment';

describe('VoidVendorPayment', () => {
  let component: VoidVendorPayment;
  let fixture: ComponentFixture<VoidVendorPayment>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VoidVendorPayment]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VoidVendorPayment);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
