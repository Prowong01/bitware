import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VendorDetailsProjects } from './vendor-details-projects';

describe('VendorDetailsProjects', () => {
  let component: VendorDetailsProjects;
  let fixture: ComponentFixture<VendorDetailsProjects>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VendorDetailsProjects]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VendorDetailsProjects);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
