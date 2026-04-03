import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfirmHideDiscount } from './confirm-hide-discount';

describe('ConfirmHideDiscount', () => {
  let component: ConfirmHideDiscount;
  let fixture: ComponentFixture<ConfirmHideDiscount>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConfirmHideDiscount]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConfirmHideDiscount);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
