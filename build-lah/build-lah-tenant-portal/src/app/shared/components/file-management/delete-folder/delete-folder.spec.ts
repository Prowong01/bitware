import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeleteFolder } from './delete-folder';

describe('DeleteFolder', () => {
  let component: DeleteFolder;
  let fixture: ComponentFixture<DeleteFolder>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeleteFolder]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DeleteFolder);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
