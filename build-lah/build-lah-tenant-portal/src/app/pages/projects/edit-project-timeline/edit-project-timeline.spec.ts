import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditProjectTimeline } from './edit-project-timeline';

describe('EditProjectTimeline', () => {
  let component: EditProjectTimeline;
  let fixture: ComponentFixture<EditProjectTimeline>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditProjectTimeline]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EditProjectTimeline);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
