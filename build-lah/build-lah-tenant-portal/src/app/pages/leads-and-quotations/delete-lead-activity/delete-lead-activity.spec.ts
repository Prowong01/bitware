import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeleteLeadActivity } from './delete-lead-activity';

describe('DeleteLeadActivity', () => {
  let component: DeleteLeadActivity;
  let fixture: ComponentFixture<DeleteLeadActivity>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeleteLeadActivity]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DeleteLeadActivity);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
