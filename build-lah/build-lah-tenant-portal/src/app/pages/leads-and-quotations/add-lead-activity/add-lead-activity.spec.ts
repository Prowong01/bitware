import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddLeadActivity } from './add-lead-activity';

describe('AddLeadActivity', () => {
  let component: AddLeadActivity;
  let fixture: ComponentFixture<AddLeadActivity>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddLeadActivity]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddLeadActivity);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
