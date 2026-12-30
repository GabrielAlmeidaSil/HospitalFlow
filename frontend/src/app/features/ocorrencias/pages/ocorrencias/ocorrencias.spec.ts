import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { ConfirmationService } from 'primeng/api';

import { Ocorrencias } from './ocorrencias';

describe('Ocorrencias', () => {
  let component: Ocorrencias;
  let fixture: ComponentFixture<Ocorrencias>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Ocorrencias],
    }).compileComponents();

    fixture = TestBed.createComponent(Ocorrencias);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  const ocorrencia = { id: 4, titulo: 'Monitor com defeito', status: 'em_resolucao', responsavel: { id: 1, nome: 'Ana' } };

  it('só o responsável, administrador ou gestor pode devolver', () => {
    const pode = (id: number, funcao: string, status = 'em_resolucao') => {
      component.usuario.set({ id, nome: 'Teste', email: 'teste@example.com', funcao } as never);

      return component.podeDevolver({ ...ocorrencia, status } as never);
    };

    expect(pode(1, 'operador')).toBe(true);
    expect(pode(2, 'operador')).toBe(false);
    expect(pode(2, 'gestor')).toBe(true);
    expect(pode(2, 'administrador')).toBe(true);
    expect(pode(2, 'visitante')).toBe(false);
    expect(pode(1, 'operador', 'resolvida')).toBe(false);
  });

  it('devolve a ocorrência depois de confirmar', () => {
    const confirmacao = fixture.debugElement.injector.get(ConfirmationService);
    vi.spyOn(confirmacao, 'confirm').mockImplementation((opcoes) => {
      opcoes.accept?.();
      return confirmacao;
    });

    component.devolverOcorrencia(ocorrencia as never);

    const requisicao = TestBed.inject(HttpTestingController).expectOne((req) => req.url.endsWith('/ocorrencias/4/devolver'));

    expect(requisicao.request.method).toBe('PATCH');
    expect(component.processandoId()).toBe(4);

    requisicao.flush({ ...ocorrencia, status: 'aberta', responsavel: null });

    expect(component.processandoId()).toBeNull();
  });
});
