import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FunilComponent } from './funnel.component';

describe('FunilComponent', () => {
  let component: FunilComponent;
  let fixture: ComponentFixture<FunilComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FunilComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(FunilComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
