import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddCompanyBank } from './add-company-bank';

describe('AddCompanyBank', () => {
  let component: AddCompanyBank;
  let fixture: ComponentFixture<AddCompanyBank>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddCompanyBank]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddCompanyBank);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
