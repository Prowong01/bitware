import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditLeadActivity } from './edit-lead-activity';

describe('EditLeadActivity', () => {
  let component: EditLeadActivity;
  let fixture: ComponentFixture<EditLeadActivity>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditLeadActivity]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EditLeadActivity);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
