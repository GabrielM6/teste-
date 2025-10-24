import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MotivosPerdasComponent } from './motivos-perdas.component';

describe('MotivosPerdasComponent', () => {
  let component: MotivosPerdasComponent;
  let fixture: ComponentFixture<MotivosPerdasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MotivosPerdasComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(MotivosPerdasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
