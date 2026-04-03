import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SignUpTwo } from './sign-up-two';

describe('SignUpTwo', () => {
  let component: SignUpTwo;
  let fixture: ComponentFixture<SignUpTwo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SignUpTwo]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SignUpTwo);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
