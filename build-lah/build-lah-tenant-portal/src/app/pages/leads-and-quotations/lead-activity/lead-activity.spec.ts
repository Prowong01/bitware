import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LeadActivity } from './lead-activity';

describe('LeadActivity', () => {
  let component: LeadActivity;
  let fixture: ComponentFixture<LeadActivity>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LeadActivity]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LeadActivity);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
