import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeleteCatalogue } from './delete-catalogue';

describe('DeleteCatalogue', () => {
  let component: DeleteCatalogue;
  let fixture: ComponentFixture<DeleteCatalogue>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeleteCatalogue]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DeleteCatalogue);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
