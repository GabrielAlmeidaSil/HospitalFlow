import { TestBed } from '@angular/core/testing';
import { Auth } from './auth';

describe('Auth', () => {
  let auth: Auth;

  function entrarComo(funcao: string) {
    auth.usuario.set({ id: 1, nome: 'Teste', email: 'teste@example.com', funcao } as never);
  }

  beforeEach(() => {
    auth = TestBed.inject(Auth);
  });

  it('operador cadastra, mas não vê relatórios', () => {
    entrarComo('operador');

    expect(auth.podeCadastrar()).toBe(true);
    expect(auth.podeVerRelatorios()).toBe(false);
  });

  it('gestor vê relatórios, mas não cadastra', () => {
    entrarComo('gestor');

    expect(auth.podeCadastrar()).toBe(false);
    expect(auth.podeVerRelatorios()).toBe(true);
  });

  it('visitante somente lê', () => {
    entrarComo('visitante');

    expect(auth.podeCadastrar()).toBe(false);
    expect(auth.podeVerRelatorios()).toBe(true);
  });

  it('sem usuário não libera nada', () => {
    expect(auth.podeCadastrar()).toBe(false);
    expect(auth.podeVerRelatorios()).toBe(false);
  });
});
