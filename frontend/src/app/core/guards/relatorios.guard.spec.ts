import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { relatoriosGuard } from './relatorios.guard';
import { Auth } from '../services/auth';

describe('relatoriosGuard', () => {
  let auth: Auth;

  const usuario = (funcao: string) => ({ id: 1, nome: 'Teste', email: 'teste@example.com', funcao });
  const executar = () => TestBed.runInInjectionContext(() => relatoriosGuard({} as never, {} as never));

  beforeEach(() => {
    auth = TestBed.inject(Auth);
  });

  it('gestor entra nos relatórios', () => {
    auth.usuario.set(usuario('gestor') as never);

    expect(executar()).toBe(true);
  });

  it('operador volta para o dashboard', () => {
    auth.usuario.set(usuario('operador') as never);

    expect((executar() as UrlTree).toString()).toBe('/dashboard');
  });

  it('abrindo pela URL busca o usuário antes de decidir', () => {
    let resultado: unknown;

    (executar() as Observable<unknown>).subscribe((valor) => (resultado = valor));

    TestBed.inject(HttpTestingController)
      .expectOne((req) => req.url.endsWith('/auth/me'))
      .flush(usuario('operador'));

    expect(String(resultado)).toBe('/dashboard');
    expect(auth.usuario()?.funcao).toBe('operador');
  });
});
