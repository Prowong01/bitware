import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RenameFile } from './rename-file';

describe('RenameFile', () => {
  let component: RenameFile;
  let fixture: ComponentFixture<RenameFile>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RenameFile]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RenameFile);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
