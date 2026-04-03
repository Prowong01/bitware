import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddProjectTask } from './add-project-task';

describe('AddProjectTask', () => {
  let component: AddProjectTask;
  let fixture: ComponentFixture<AddProjectTask>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddProjectTask]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddProjectTask);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
