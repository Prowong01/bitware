import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditProjectTaskboard } from './edit-project-taskboard';

describe('EditProjectTaskboard', () => {
  let component: EditProjectTaskboard;
  let fixture: ComponentFixture<EditProjectTaskboard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditProjectTaskboard]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EditProjectTaskboard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
