import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StackedPaymentBar } from './stacked-payment-bar';

describe('StackedPaymentBar', () => {
  let component: StackedPaymentBar;
  let fixture: ComponentFixture<StackedPaymentBar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StackedPaymentBar]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StackedPaymentBar);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
