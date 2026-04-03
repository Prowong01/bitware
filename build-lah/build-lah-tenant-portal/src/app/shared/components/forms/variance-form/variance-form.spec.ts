import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VarianceForm } from './variance-form';

describe('VarianceForm', () => {
  let component: VarianceForm;
  let fixture: ComponentFixture<VarianceForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VarianceForm]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VarianceForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
