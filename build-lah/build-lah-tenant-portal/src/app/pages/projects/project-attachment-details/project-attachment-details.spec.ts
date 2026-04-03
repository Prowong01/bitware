import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProjectAttachmentDetails } from './project-attachment-details';

describe('ProjectAttachmentDetails', () => {
  let component: ProjectAttachmentDetails;
  let fixture: ComponentFixture<ProjectAttachmentDetails>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectAttachmentDetails]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProjectAttachmentDetails);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
