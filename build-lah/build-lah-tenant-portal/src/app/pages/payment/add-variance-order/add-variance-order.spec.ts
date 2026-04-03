import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddVarianceOrder } from './add-variance-order';

describe('AddVarianceOrder', () => {
  let component: AddVarianceOrder;
  let fixture: ComponentFixture<AddVarianceOrder>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddVarianceOrder]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddVarianceOrder);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
