import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemCategory } from './item-category';

describe('ItemCategory', () => {
  let component: ItemCategory;
  let fixture: ComponentFixture<ItemCategory>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ItemCategory]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemCategory);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
