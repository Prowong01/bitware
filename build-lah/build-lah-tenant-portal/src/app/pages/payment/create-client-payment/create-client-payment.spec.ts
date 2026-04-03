import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateClientPayment } from './create-client-payment';

describe('CreateClientPayment', () => {
  let component: CreateClientPayment;
  let fixture: ComponentFixture<CreateClientPayment>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateClientPayment]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CreateClientPayment);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
