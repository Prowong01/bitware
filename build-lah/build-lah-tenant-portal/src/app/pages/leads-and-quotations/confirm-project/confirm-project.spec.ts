import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfirmProject } from './confirm-project';

describe('ConfirmProject', () => {
  let component: ConfirmProject;
  let fixture: ComponentFixture<ConfirmProject>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConfirmProject]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConfirmProject);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
