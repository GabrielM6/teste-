import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StatusInstanceComponent } from './status-instance.component';

describe('StatusInstanceComponent', () => {
  let component: StatusInstanceComponent;
  let fixture: ComponentFixture<StatusInstanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StatusInstanceComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(StatusInstanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
