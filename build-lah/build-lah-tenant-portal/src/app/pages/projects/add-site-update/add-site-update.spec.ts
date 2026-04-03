import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddSiteUpdate } from './add-site-update';

describe('AddSiteUpdate', () => {
  let component: AddSiteUpdate;
  let fixture: ComponentFixture<AddSiteUpdate>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddSiteUpdate]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddSiteUpdate);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
