import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SiteUpdate } from './site-update';

describe('SiteUpdate', () => {
  let component: SiteUpdate;
  let fixture: ComponentFixture<SiteUpdate>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SiteUpdate]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SiteUpdate);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
