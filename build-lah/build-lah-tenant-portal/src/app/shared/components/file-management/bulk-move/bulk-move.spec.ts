import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BulkMove } from './bulk-move';

describe('BulkMove', () => {
  let component: BulkMove;
  let fixture: ComponentFixture<BulkMove>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BulkMove]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BulkMove);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
