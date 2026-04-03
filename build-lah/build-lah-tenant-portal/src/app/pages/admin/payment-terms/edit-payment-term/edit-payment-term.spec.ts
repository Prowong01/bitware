import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditPaymentTerm } from './edit-payment-term';

describe('EditPaymentTerm', () => {
  let component: EditPaymentTerm;
  let fixture: ComponentFixture<EditPaymentTerm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditPaymentTerm]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EditPaymentTerm);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
