import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeleteProjectTask } from './delete-project-task';

describe('DeleteProjectTask', () => {
  let component: DeleteProjectTask;
  let fixture: ComponentFixture<DeleteProjectTask>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeleteProjectTask]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DeleteProjectTask);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
