import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UpgradeNowBox } from './upgrade-now-box';

describe('UpgradeNowBox', () => {
  let component: UpgradeNowBox;
  let fixture: ComponentFixture<UpgradeNowBox>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UpgradeNowBox]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UpgradeNowBox);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
