import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { ConfirmationService } from 'primeng/api';

import { Pacientes } from './pacientes';

describe('Pacientes', () => {
  let component: Pacientes;
  let fixture: ComponentFixture<Pacientes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Pacientes],
    }).compileComponents();

    fixture = TestBed.createComponent(Pacientes);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('só inativa o paciente depois de confirmar', () => {
    const paciente = { id: 3, nome: 'Ana Souza', cpf: '12345678901', data_nascimento: '1990-01-01', ativo: true };
    const confirmacao = fixture.debugElement.injector.get(ConfirmationService);
    const api = TestBed.inject(HttpTestingController);
    const confirm = vi.spyOn(confirmacao, 'confirm').mockReturnValue(confirmacao);

    component.alterarSituacao(paciente);
    api.expectNone((req) => req.url.endsWith('/pacientes/3/situacao'));

    confirm.mock.calls[0][0].accept?.();

    const requisicao = api.expectOne((req) => req.url.endsWith('/pacientes/3/situacao'));
    expect(requisicao.request.body).toEqual({ ativo: false });
  });
});
