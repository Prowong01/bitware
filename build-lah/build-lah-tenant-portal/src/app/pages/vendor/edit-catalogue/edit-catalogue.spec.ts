import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditCatalogue } from './edit-catalogue';

describe('EditCatalogue', () => {
  let component: EditCatalogue;
  let fixture: ComponentFixture<EditCatalogue>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditCatalogue]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EditCatalogue);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
