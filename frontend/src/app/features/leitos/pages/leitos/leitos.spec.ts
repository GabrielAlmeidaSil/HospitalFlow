import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { ConfirmationService } from 'primeng/api';

import { Leitos } from './leitos';

describe('Leitos', () => {
  let component: Leitos;
  let fixture: ComponentFixture<Leitos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Leitos],
    }).compileComponents();

    fixture = TestBed.createComponent(Leitos);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  const leito = { id: 7, codigo: 'UTI-01', status: 'higienizacao', ativo: true, setor_id: 1, setor: { id: 1, nome: 'UTI' } };

  it('libera o leito depois de confirmar', () => {
    const confirmacao = fixture.debugElement.injector.get(ConfirmationService);
    vi.spyOn(confirmacao, 'confirm').mockImplementation((opcoes) => {
      opcoes.accept?.();
      return confirmacao;
    });

    component.liberar(leito as never);

    const requisicao = TestBed.inject(HttpTestingController).expectOne((req) => req.url.endsWith('/leitos/7/liberar'));

    expect(requisicao.request.method).toBe('PATCH');
    expect(component.processandoId()).toBe(7);

    requisicao.flush({ ...leito, status: 'disponivel' });

    expect(component.processandoId()).toBeNull();
  });

  it('coloca o leito em manutenção depois de confirmar', () => {
    const confirmacao = fixture.debugElement.injector.get(ConfirmationService);
    vi.spyOn(confirmacao, 'confirm').mockImplementation((opcoes) => {
      opcoes.accept?.();
      return confirmacao;
    });

    component.colocarEmManutencao({ ...leito, status: 'disponivel' } as never);

    const requisicao = TestBed.inject(HttpTestingController).expectOne((req) => req.url.endsWith('/leitos/7/manutencao'));

    expect(requisicao.request.method).toBe('PATCH');

    requisicao.flush({ ...leito, status: 'manutencao' });

    expect(component.processandoId()).toBeNull();
  });

  it('só leito ativo e sem paciente pode ir para manutenção', () => {
    const pode = (status: string, ativo = true) => component.podeIrParaManutencao({ ...leito, status, ativo } as never);

    expect(pode('disponivel')).toBe(true);
    expect(pode('higienizacao')).toBe(true);
    expect(pode('ocupado')).toBe(false);
    expect(pode('manutencao')).toBe(false);
    expect(pode('disponivel', false)).toBe(false);
  });

  it('leito ocupado não deixa trocar o setor', () => {
    component.abrirEdicao({ ...leito, status: 'ocupado' } as never);
    expect(component.formLeito.controls.setor_id.disabled).toBe(true);

    component.abrirEdicao({ ...leito, status: 'disponivel' } as never);
    expect(component.formLeito.controls.setor_id.disabled).toBe(false);
  });

  it('clicar duas vezes em salvar envia uma vez só', () => {
    component.abrirCriacao();
    component.formLeito.setValue({ codigo: 'UTI-09', setor_id: 1 });

    component.salvar();
    component.salvar();

    const enviadas = TestBed.inject(HttpTestingController).match((req) => req.method === 'POST');

    expect(enviadas.length).toBe(1);
  });
});
