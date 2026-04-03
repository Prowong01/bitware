import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VerticalTimeline } from './vertical-timeline';

describe('VerticalTimeline', () => {
  let component: VerticalTimeline;
  let fixture: ComponentFixture<VerticalTimeline>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VerticalTimeline]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VerticalTimeline);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
