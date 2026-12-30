import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CardStatus } from './card-status';

describe('CardStatus', () => {
  let component: CardStatus;
  let fixture: ComponentFixture<CardStatus>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CardStatus],
    }).compileComponents();

    fixture = TestBed.createComponent(CardStatus);
    fixture.componentRef.setInput('resumo', { leitos_total: 4, leitos_ocupados: 1, leitos_disponiveis: 3, porcentagem_ocupacao: 25, pacientes_em_atendimento: 1, altas_hoje: 0 });
    fixture.componentRef.setInput('ocorrencias', { abertas: 1, em_resolucao: 1, criticas_pendentes: 0, resolvidas_hoje: 0 });
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
