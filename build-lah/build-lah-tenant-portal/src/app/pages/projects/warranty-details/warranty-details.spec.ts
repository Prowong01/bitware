import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WarrantyDetails } from './warranty-details';

describe('WarrantyDetails', () => {
  let component: WarrantyDetails;
  let fixture: ComponentFixture<WarrantyDetails>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WarrantyDetails]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WarrantyDetails);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
