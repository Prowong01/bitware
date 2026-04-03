import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaymentBar } from './payment-bar';

describe('PaymentBar', () => {
  let component: PaymentBar;
  let fixture: ComponentFixture<PaymentBar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentBar]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PaymentBar);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
