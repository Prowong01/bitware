import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HalfDoughnutChart } from './half-doughnut-chart';

describe('HalfDoughnutChart', () => {
  let component: HalfDoughnutChart;
  let fixture: ComponentFixture<HalfDoughnutChart>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HalfDoughnutChart]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HalfDoughnutChart);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
