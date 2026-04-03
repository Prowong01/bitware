import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateVendorPayment } from './create-vendor-payment';

describe('CreateVendorPayment', () => {
  let component: CreateVendorPayment;
  let fixture: ComponentFixture<CreateVendorPayment>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateVendorPayment]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CreateVendorPayment);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
