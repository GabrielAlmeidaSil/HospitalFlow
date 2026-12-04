import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TransferenciasPorSetor } from './transferencias-por-setor';

describe('TransferenciasPorSetor', () => {
  let component: TransferenciasPorSetor;
  let fixture: ComponentFixture<TransferenciasPorSetor>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TransferenciasPorSetor],
    }).compileComponents();

    fixture = TestBed.createComponent(TransferenciasPorSetor);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
