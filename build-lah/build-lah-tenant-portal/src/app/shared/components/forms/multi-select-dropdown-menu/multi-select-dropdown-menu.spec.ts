import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiSelectDropdownMenu } from './multi-select-dropdown-menu';

describe('MultiSelectDropdownMenu', () => {
  let component: MultiSelectDropdownMenu;
  let fixture: ComponentFixture<MultiSelectDropdownMenu>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MultiSelectDropdownMenu]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MultiSelectDropdownMenu);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
