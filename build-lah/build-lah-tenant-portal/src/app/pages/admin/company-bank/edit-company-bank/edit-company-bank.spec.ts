import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditCompanyBank } from './edit-company-bank';

describe('EditCompanyBank', () => {
  let component: EditCompanyBank;
  let fixture: ComponentFixture<EditCompanyBank>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditCompanyBank]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EditCompanyBank);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
