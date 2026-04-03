import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddPaymentTerm } from './add-payment-term';

describe('AddPaymentTerm', () => {
  let component: AddPaymentTerm;
  let fixture: ComponentFixture<AddPaymentTerm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddPaymentTerm]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddPaymentTerm);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
