import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { LoginRequest, LoginResponse, UsuarioResponse } from '../models/auth.models';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  private http = inject(HttpClient)

  private apiUrl = `${environment.apiUrl}/auth`;

  private readonly tokenKey = 'hospitalflow_token';
  private readonly visitanteKey = 'hospitalflow_visitante';

  usuario = signal<UsuarioResponse | null>(null);

  podeCadastrar = computed(() => this.temFuncao('administrador', 'operador'));
  podeDevolverDeOutro = computed(() => this.temFuncao('administrador', 'gestor'));
  podeVerRelatorios = computed(() => this.temFuncao('administrador', 'gestor', 'visitante'));

  private temFuncao(...funcoes: string[]): boolean {
    const usuario = this.usuario();

    return usuario !== null && funcoes.includes(usuario.funcao);
  }

  login(dados: LoginRequest) {
    return this.http.post<LoginResponse>(
      `${this.apiUrl}/login`,
      dados
    );
  }

  loginVisitante() {
    return this.http.post<LoginResponse>(
      `${this.apiUrl}/visitante`,
      {}
    );
  }

  salvarToken(token: string, visitante: boolean = false) {
    localStorage.setItem(this.tokenKey, token)
    localStorage.setItem(this.visitanteKey, String(visitante))
  }

  ehVisitante(): boolean {
    return localStorage.getItem(this.visitanteKey) === 'true';
  }

  obterToken(): string | null {
    return localStorage.getItem(this.tokenKey)
  }

  removerToken() {
    localStorage.removeItem(this.tokenKey)
    localStorage.removeItem(this.visitanteKey)
    this.usuario.set(null)
  }

  estaAutenticado(): boolean {
    return this.obterToken() !== null;
  }

  obter_usuario_atual() {
    return this.http.get<UsuarioResponse>(
      `${this.apiUrl}/me`
    )
  }
}

