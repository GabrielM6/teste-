import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfigInstanciasComponent } from './instance-settings.component';

describe('ConfigInstanciasComponent', () => {
  let component: ConfigInstanciasComponent;
  let fixture: ComponentFixture<ConfigInstanciasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConfigInstanciasComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ConfigInstanciasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
