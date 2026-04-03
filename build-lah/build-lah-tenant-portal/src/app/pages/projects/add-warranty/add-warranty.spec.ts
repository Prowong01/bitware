import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddWarranty } from './add-warranty';

describe('AddWarranty', () => {
  let component: AddWarranty;
  let fixture: ComponentFixture<AddWarranty>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddWarranty]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddWarranty);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
