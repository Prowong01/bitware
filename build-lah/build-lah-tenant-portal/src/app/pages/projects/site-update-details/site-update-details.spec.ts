import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SiteUpdateDetails } from './site-update-details';

describe('SiteUpdateDetails', () => {
  let component: SiteUpdateDetails;
  let fixture: ComponentFixture<SiteUpdateDetails>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SiteUpdateDetails]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SiteUpdateDetails);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
