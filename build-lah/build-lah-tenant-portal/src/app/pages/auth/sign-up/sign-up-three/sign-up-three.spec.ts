import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SignUpThree } from './sign-up-three';

describe('SignUpThree', () => {
  let component: SignUpThree;
  let fixture: ComponentFixture<SignUpThree>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SignUpThree]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SignUpThree);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
