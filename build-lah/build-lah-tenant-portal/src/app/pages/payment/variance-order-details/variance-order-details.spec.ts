import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VarianceOrderDetails } from './variance-order-details';

describe('VarianceOrderDetails', () => {
  let component: VarianceOrderDetails;
  let fixture: ComponentFixture<VarianceOrderDetails>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VarianceOrderDetails]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VarianceOrderDetails);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
