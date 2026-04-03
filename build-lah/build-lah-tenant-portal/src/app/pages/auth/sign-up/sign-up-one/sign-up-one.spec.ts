import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SignUpOne } from './sign-up-one';

describe('SignUpOne', () => {
  let component: SignUpOne;
  let fixture: ComponentFixture<SignUpOne>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SignUpOne]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SignUpOne);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
