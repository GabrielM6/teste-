import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DisableValidationComponent } from './disable-validation.component';

describe('DisableValidationComponent', () => {
  let component: DisableValidationComponent;
  let fixture: ComponentFixture<DisableValidationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DisableValidationComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(DisableValidationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
