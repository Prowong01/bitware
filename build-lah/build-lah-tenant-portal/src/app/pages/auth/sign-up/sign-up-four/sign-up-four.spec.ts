import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SignUpFour } from './sign-up-four';

describe('SignUpFour', () => {
  let component: SignUpFour;
  let fixture: ComponentFixture<SignUpFour>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SignUpFour]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SignUpFour);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
