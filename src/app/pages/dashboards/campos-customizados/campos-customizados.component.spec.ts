import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CamposCustomizadosComponent } from './campos-customizados.component';

describe('CamposCustomizadosComponent', () => {
  let component: CamposCustomizadosComponent;
  let fixture: ComponentFixture<CamposCustomizadosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CamposCustomizadosComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CamposCustomizadosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
