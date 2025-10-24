import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActivitiesCompactComponent } from './activities-compact.component';

describe('ActivitiesCompactComponent', () => {
  let component: ActivitiesCompactComponent;
  let fixture: ComponentFixture<ActivitiesCompactComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ActivitiesCompactComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ActivitiesCompactComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
