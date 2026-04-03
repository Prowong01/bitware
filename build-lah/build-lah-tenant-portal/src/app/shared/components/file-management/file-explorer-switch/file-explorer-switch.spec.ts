import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FileExplorerSwitch } from './file-explorer-switch';

describe('FileExplorerSwitch', () => {
  let component: FileExplorerSwitch;
  let fixture: ComponentFixture<FileExplorerSwitch>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FileExplorerSwitch]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FileExplorerSwitch);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
