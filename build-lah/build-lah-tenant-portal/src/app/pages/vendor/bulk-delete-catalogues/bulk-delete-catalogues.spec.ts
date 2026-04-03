import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BulkDeleteCatalogues } from './bulk-delete-catalogues';

describe('BulkDeleteCatalogues', () => {
  let component: BulkDeleteCatalogues;
  let fixture: ComponentFixture<BulkDeleteCatalogues>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BulkDeleteCatalogues]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BulkDeleteCatalogues);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
