import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaymentDashboard } from './payment-dashboard';

describe('PaymentDashboard', () => {
  let component: PaymentDashboard;
  let fixture: ComponentFixture<PaymentDashboard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentDashboard]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PaymentDashboard);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
