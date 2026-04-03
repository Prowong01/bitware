import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeleteItem } from './delete-item';

describe('DeleteItem', () => {
  let component: DeleteItem;
  let fixture: ComponentFixture<DeleteItem>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeleteItem]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DeleteItem);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
