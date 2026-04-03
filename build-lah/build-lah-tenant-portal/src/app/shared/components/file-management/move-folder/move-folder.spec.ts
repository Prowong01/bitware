import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MoveFolder } from './move-folder';

describe('MoveFolder', () => {
  let component: MoveFolder;
  let fixture: ComponentFixture<MoveFolder>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MoveFolder]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MoveFolder);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
