import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeleteProjectTaskboard } from './delete-project-taskboard';

describe('DeleteProjectTaskboard', () => {
  let component: DeleteProjectTaskboard;
  let fixture: ComponentFixture<DeleteProjectTaskboard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeleteProjectTaskboard]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DeleteProjectTaskboard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
