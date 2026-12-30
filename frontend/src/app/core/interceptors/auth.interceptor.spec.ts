import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { authInterceptor } from './auth.interceptor';
import { Auth } from '../services/auth';
import { NotificacaoService } from '../services/notificacao.service';

describe('authInterceptor', () => {
  let http: HttpClient;
  let api: HttpTestingController;
  let auth: Auth;

  const naoAutorizado = { status: 401, statusText: 'Unauthorized' };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting()]
    });

    http = TestBed.inject(HttpClient);
    api = TestBed.inject(HttpTestingController);
    auth = TestBed.inject(Auth);
    auth.salvarToken('token-teste');
  });

  afterEach(() => {
    auth.removerToken();
    vi.restoreAllMocks();
  });

  it('sessão expirada avisa uma vez só e volta para o login', () => {
    const erro = vi.spyOn(TestBed.inject(NotificacaoService), 'erro');
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const erroDaTela = vi.fn();

    http.get('/leitos').subscribe({ error: erroDaTela });
    http.get('/pacientes').subscribe({ error: erroDaTela });

    api.expectOne('/leitos').flush({ detail: 'Token inválido' }, naoAutorizado);
    api.expectOne('/pacientes').flush({ detail: 'Token inválido' }, naoAutorizado);

    expect(auth.estaAutenticado()).toBe(false);
    expect(erro).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith(['/login']);
    expect(erroDaTela).not.toHaveBeenCalled();
  });

  it('senha errada no login não conta como sessão expirada', () => {
    const erroDaTela = vi.fn();

    http.post('/auth/login', {}).subscribe({ error: erroDaTela });
    api.expectOne('/auth/login').flush({ detail: 'Email ou senha inválidos' }, naoAutorizado);

    expect(erroDaTela).toHaveBeenCalledTimes(1);
    expect(auth.estaAutenticado()).toBe(true);
  });

  it('outros erros continuam chegando na tela', () => {
    const erroDaTela = vi.fn();

    http.get('/leitos').subscribe({ error: erroDaTela });
    api.expectOne('/leitos').flush({}, { status: 403, statusText: 'Forbidden' });

    expect(erroDaTela).toHaveBeenCalledTimes(1);
    expect(auth.estaAutenticado()).toBe(true);
  });
});
