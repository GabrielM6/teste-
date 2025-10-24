import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FunilFormComponent } from './funnel-form.component';

describe('FunilFormComponent', () => {
  let component: FunilFormComponent;
  let fixture: ComponentFixture<FunilFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FunilFormComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(FunilFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
