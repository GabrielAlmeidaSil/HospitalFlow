import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';

import { Atendimentos } from './atendimentos';

describe('Atendimentos', () => {
  let component: Atendimentos;
  let fixture: ComponentFixture<Atendimentos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Atendimentos],
    }).compileComponents();

    fixture = TestBed.createComponent(Atendimentos);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('busca na API o paciente que não está na lista', async () => {
    const ana = { id: 1, nome: 'Ana Souza', cpf: '12345678901', data_nascimento: '1990-01-01', ativo: true };
    const zelia = { ...ana, id: 150, nome: 'Zélia Prado', cpf: '98765432100' };

    component.pacientes.set([ana]);
    component.buscarPaciente('zél');

    await new Promise((resolve) => setTimeout(resolve, 350));

    TestBed.inject(HttpTestingController)
      .expectOne((req) => req.url.endsWith('/pacientes/') && req.params.get('busca') === 'zél')
      .flush({ items: [ana, zelia], total: 2, pagina: 1, tamanho_pagina: 100, total_paginas: 1 });

    expect(component.pacientes().map((paciente) => paciente.id)).toEqual([1, 150]);
  });
});
