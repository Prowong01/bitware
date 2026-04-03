import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BreakdownBar } from './breakdown-bar';

describe('BreakdownBar', () => {
  let component: BreakdownBar;
  let fixture: ComponentFixture<BreakdownBar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BreakdownBar]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BreakdownBar);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
