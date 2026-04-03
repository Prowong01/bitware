import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SignUpFive } from './sign-up-five';

describe('SignUpFive', () => {
  let component: SignUpFive;
  let fixture: ComponentFixture<SignUpFive>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SignUpFive]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SignUpFive);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
