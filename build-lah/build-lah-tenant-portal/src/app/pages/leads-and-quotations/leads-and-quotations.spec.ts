import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LeadsAndQuotations } from './leads-and-quotations';

describe('LeadsAndQuotations', () => {
  let component: LeadsAndQuotations;
  let fixture: ComponentFixture<LeadsAndQuotations>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LeadsAndQuotations]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LeadsAndQuotations);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
