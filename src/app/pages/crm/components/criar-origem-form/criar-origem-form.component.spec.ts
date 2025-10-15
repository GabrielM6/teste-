import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CriarOrigemFormComponent } from './criar-origem-form.component';

describe('CriarOrigemFormComponent', () => {
  let component: CriarOrigemFormComponent;
  let fixture: ComponentFixture<CriarOrigemFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CriarOrigemFormComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CriarOrigemFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
