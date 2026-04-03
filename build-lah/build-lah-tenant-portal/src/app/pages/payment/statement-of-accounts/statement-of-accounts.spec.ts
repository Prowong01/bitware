import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StatementOfAccounts } from './statement-of-accounts';

describe('StatementOfAccounts', () => {
  let component: StatementOfAccounts;
  let fixture: ComponentFixture<StatementOfAccounts>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StatementOfAccounts]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StatementOfAccounts);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
