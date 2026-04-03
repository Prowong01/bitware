import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddHandover } from './add-handover';

describe('AddHandover', () => {
  let component: AddHandover;
  let fixture: ComponentFixture<AddHandover>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddHandover]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddHandover);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
