import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CatalogueExplorer } from './catalogue-explorer';

describe('CatalogueExplorer', () => {
  let component: CatalogueExplorer;
  let fixture: ComponentFixture<CatalogueExplorer>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CatalogueExplorer]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CatalogueExplorer);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
