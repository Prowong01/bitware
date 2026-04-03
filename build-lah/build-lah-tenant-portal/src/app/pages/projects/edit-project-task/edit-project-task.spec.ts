import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditProjectTask } from './edit-project-task';

describe('EditProjectTask', () => {
  let component: EditProjectTask;
  let fixture: ComponentFixture<EditProjectTask>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditProjectTask]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EditProjectTask);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
