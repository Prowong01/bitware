import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MetaData } from './meta-data';

describe('MetaData', () => {
  let component: MetaData;
  let fixture: ComponentFixture<MetaData>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MetaData]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MetaData);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
