import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MotivosPerdasFormComponent } from './motivos-perdas-form.component';

describe('MotivosPerdasFormComponent', () => {
  let component: MotivosPerdasFormComponent;
  let fixture: ComponentFixture<MotivosPerdasFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MotivosPerdasFormComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(MotivosPerdasFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
