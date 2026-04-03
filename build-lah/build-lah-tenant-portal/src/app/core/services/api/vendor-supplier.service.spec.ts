import { TestBed } from '@angular/core/testing';

import { VendorSupplierService } from './vendor-supplier.service';

describe('VendorSupplierService', () => {
  let service: VendorSupplierService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(VendorSupplierService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
