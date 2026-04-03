import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManageProjectHandler } from './manage-project-handler';

describe('ManageProjectHandler', () => {
  let component: ManageProjectHandler;
  let fixture: ComponentFixture<ManageProjectHandler>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ManageProjectHandler]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ManageProjectHandler);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
