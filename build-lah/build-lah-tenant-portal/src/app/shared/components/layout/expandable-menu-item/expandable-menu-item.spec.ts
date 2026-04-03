import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExpandableMenuItem } from './expandable-menu-item';

describe('ExpandableMenuItem', () => {
  let component: ExpandableMenuItem;
  let fixture: ComponentFixture<ExpandableMenuItem>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExpandableMenuItem]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ExpandableMenuItem);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
