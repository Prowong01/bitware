import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VoidClientInvoice } from './void-client-invoice';

describe('VoidClientInvoice', () => {
  let component: VoidClientInvoice;
  let fixture: ComponentFixture<VoidClientInvoice>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VoidClientInvoice]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VoidClientInvoice);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
