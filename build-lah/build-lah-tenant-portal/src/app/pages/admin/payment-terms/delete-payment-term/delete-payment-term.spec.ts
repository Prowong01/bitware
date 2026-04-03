import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeletePaymentTerm } from './delete-payment-term';

describe('DeletePaymentTerm', () => {
  let component: DeletePaymentTerm;
  let fixture: ComponentFixture<DeletePaymentTerm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeletePaymentTerm]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DeletePaymentTerm);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
