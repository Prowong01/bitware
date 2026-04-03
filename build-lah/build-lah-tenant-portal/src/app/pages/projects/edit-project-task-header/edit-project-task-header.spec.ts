import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditProjectTaskHeader } from './edit-project-task-header';

describe('EditProjectTaskHeader', () => {
  let component: EditProjectTaskHeader;
  let fixture: ComponentFixture<EditProjectTaskHeader>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditProjectTaskHeader]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EditProjectTaskHeader);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
