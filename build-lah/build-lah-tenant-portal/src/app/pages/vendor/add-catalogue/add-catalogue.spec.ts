import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddCatalogue } from './add-catalogue';

describe('AddCatalogue', () => {
  let component: AddCatalogue;
  let fixture: ComponentFixture<AddCatalogue>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddCatalogue]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddCatalogue);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
