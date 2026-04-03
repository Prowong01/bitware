import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClientInvoiceDetails } from './client-invoice-details';

describe('ClientInvoiceDetails', () => {
  let component: ClientInvoiceDetails;
  let fixture: ComponentFixture<ClientInvoiceDetails>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClientInvoiceDetails]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClientInvoiceDetails);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
