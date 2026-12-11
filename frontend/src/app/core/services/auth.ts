import { Injectable, inject } from '@angular/core';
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

  login(dados: LoginRequest) {
    return this.http.post<LoginResponse>(
      `${this.apiUrl}/login`,
      dados
    );
  }

  salvarToken(token: string) {
    localStorage.setItem(this.tokenKey, token)
  }

  obterToken(): string | null {
    return localStorage.getItem(this.tokenKey)
  }

  removerToken() {
    localStorage.removeItem(this.tokenKey)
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

