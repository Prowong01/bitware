import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConstructionProgress } from './construction-progress';

describe('ConstructionProgress', () => {
  let component: ConstructionProgress;
  let fixture: ComponentFixture<ConstructionProgress>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConstructionProgress]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConstructionProgress);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
