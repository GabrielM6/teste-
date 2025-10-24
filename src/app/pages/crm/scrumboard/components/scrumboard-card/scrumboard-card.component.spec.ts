import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ScrumboardCardComponent } from './scrumboard-card.component';

describe('ScrumboardCardComponent', () => {
  let component: ScrumboardCardComponent;
  let fixture: ComponentFixture<ScrumboardCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ScrumboardCardComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ScrumboardCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
