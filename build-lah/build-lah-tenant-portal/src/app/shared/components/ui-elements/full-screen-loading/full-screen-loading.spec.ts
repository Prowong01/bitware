import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FullScreenLoading } from './full-screen-loading';

describe('FullScreenLoading', () => {
  let component: FullScreenLoading;
  let fixture: ComponentFixture<FullScreenLoading>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FullScreenLoading]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FullScreenLoading);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
