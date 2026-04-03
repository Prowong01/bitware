import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TagDropdownMenu } from './tag-dropdown-menu';

describe('TagDropdownMenu', () => {
  let component: TagDropdownMenu;
  let fixture: ComponentFixture<TagDropdownMenu>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TagDropdownMenu]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TagDropdownMenu);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
