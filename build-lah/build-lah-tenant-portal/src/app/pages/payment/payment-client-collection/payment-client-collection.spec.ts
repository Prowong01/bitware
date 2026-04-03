import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaymentClientCollection } from './payment-client-collection';

describe('PaymentClientCollection', () => {
  let component: PaymentClientCollection;
  let fixture: ComponentFixture<PaymentClientCollection>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentClientCollection]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PaymentClientCollection);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
