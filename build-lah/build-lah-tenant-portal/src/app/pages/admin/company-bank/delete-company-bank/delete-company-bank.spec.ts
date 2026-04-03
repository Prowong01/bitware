import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeleteCompanyBank } from './delete-company-bank';

describe('DeleteCompanyBank', () => {
  let component: DeleteCompanyBank;
  let fixture: ComponentFixture<DeleteCompanyBank>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeleteCompanyBank]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DeleteCompanyBank);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
