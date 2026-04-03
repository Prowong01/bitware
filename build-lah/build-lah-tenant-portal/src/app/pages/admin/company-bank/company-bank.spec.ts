import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompanyBank } from './company-bank';

describe('CompanyBank', () => {
  let component: CompanyBank;
  let fixture: ComponentFixture<CompanyBank>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompanyBank]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CompanyBank);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
