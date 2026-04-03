import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateClientInvoice } from './create-client-invoice';

describe('CreateClientInvoice', () => {
  let component: CreateClientInvoice;
  let fixture: ComponentFixture<CreateClientInvoice>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateClientInvoice]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CreateClientInvoice);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
