import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MoveAttachment } from './move-attachment';

describe('MoveAttachment', () => {
  let component: MoveAttachment;
  let fixture: ComponentFixture<MoveAttachment>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MoveAttachment]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MoveAttachment);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
