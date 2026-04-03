import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProfitMarginSummary } from './profit-margin-summary';

describe('ProfitMarginSummary', () => {
  let component: ProfitMarginSummary;
  let fixture: ComponentFixture<ProfitMarginSummary>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProfitMarginSummary]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProfitMarginSummary);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
