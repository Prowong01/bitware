import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeleteAttachment } from './delete-attachment';

describe('DeleteAttachment', () => {
  let component: DeleteAttachment;
  let fixture: ComponentFixture<DeleteAttachment>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeleteAttachment]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DeleteAttachment);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
