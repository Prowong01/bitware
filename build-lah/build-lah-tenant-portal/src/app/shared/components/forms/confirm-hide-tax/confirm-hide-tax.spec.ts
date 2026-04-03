import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfirmHideTax } from './confirm-hide-tax';

describe('ConfirmHideTax', () => {
  let component: ConfirmHideTax;
  let fixture: ComponentFixture<ConfirmHideTax>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConfirmHideTax]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConfirmHideTax);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
