import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UpdateFolder } from './update-folder';

describe('UpdateFolder', () => {
  let component: UpdateFolder;
  let fixture: ComponentFixture<UpdateFolder>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UpdateFolder]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UpdateFolder);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
