import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddQuotation } from './add-quotation';

describe('AddQuotation', () => {
  let component: AddQuotation;
  let fixture: ComponentFixture<AddQuotation>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddQuotation]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddQuotation);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
