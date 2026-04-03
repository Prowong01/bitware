import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BulkDelete } from './bulk-delete';

describe('BulkDelete', () => {
  let component: BulkDelete;
  let fixture: ComponentFixture<BulkDelete>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BulkDelete]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BulkDelete);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
