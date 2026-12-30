import { Component, Inject, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { PasswordModule } from 'primeng/password'
import { Auth } from '../../../../core/services/auth';
import { Router } from '@angular/router';
import { NotificacaoService } from '../../../../core/services/notificacao.service';
import { DividerModule } from 'primeng/divider';

@Component({
  imports: [
    ReactiveFormsModule,
    CardModule,
    ButtonModule,
    InputTextModule,
    IconFieldModule,
    InputIconModule,
    PasswordModule,
    DividerModule
  ],
  selector: 'app-login',
  styleUrl: './login.scss',
  templateUrl: './login.html'
})
export class Login {

  private authService = inject(Auth);
  private router = inject(Router);
  private notificacao = inject(NotificacaoService);

  entrandoVisitante = signal(false);

  formulario = new FormGroup({
    email: new FormControl('', [
      Validators.required,
      Validators.email
    ]),

    senha: new FormControl('', [
      Validators.required
    ])
  });

  entrar() {
    if (this.formulario.invalid) {
      this.notificacao.erro('Email ou senha incorretos.');
      return;
    }

    const dados = {
      email: this.formulario.value.email!,
      senha: this.formulario.value.senha!
    }

    this.authService.login(dados).subscribe({
      next: (resposta) => {
        this.authService.salvarToken(
          resposta.access_token
        );

        this.router.navigate(['/dashboard']);
      },

      error: (erro) => {
        console.error('Erro no login: ', erro);

        if(erro.status === 401) {
          this.notificacao.erro('Email ou senha incorretos.');
        } else {
          this.notificacao.erroHttp(erro, 'Não foi possível realizar o login.');
        }
      }
    });
  }

  entrarComoVisitante() {
    this.entrandoVisitante.set(true);

    this.authService.loginVisitante().subscribe({
      next: (resposta) => {
        this.authService.salvarToken(
          resposta.access_token,
          true
        );

        this.router.navigate(['/dashboard']);
      },

      error: (erro) => {
        console.error('Erro no login de visitante: ', erro);
        this.notificacao.erroHttp(erro, 'Não foi possível entrar como visitante.');
        this.entrandoVisitante.set(false);
      }
    });
  }

}
