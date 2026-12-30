import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { finalize } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { Sidebar } from '../sidebar/sidebar/sidebar';
import { Header } from '../header/header/header';
import { MenuMobile } from '../menu-mobile/menu-mobile';
import { Auth } from '../../core/services/auth';

@Component({
  selector: 'app-main-layout',
  imports: [Sidebar, RouterOutlet, Header, MenuMobile, ButtonModule],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss',
})
export class MainLayout implements OnInit {
  private authService = inject(Auth);
  private router = inject(Router);

  ehVisitante = this.authService.ehVisitante();
  usuario = this.authService.usuario;
  podeVerRelatorios = this.authService.podeVerRelatorios;

  carregandoUsuario = signal(false);
  erroUsuario = signal(false);

  ngOnInit() {
    this.carregarUsuario();
  }

  // SEM O USUÁRIO NÃO DÁ PRA SABER QUAIS BOTÕES LIBERAR
  carregarUsuario() {
    this.carregandoUsuario.set(true);

    this.authService.obter_usuario_atual()
      .pipe(finalize(() => this.carregandoUsuario.set(false)))
      .subscribe({
        next: (usuario) => {
          this.usuario.set(usuario);
          this.erroUsuario.set(false);
        },
        error: (erro) => {
          console.error('Erro ao carregar usuário: ', erro);
          this.erroUsuario.set(true);
        }
      });
  }

  sair() {
    this.authService.removerToken();
    this.router.navigate(['/login']);
  }
}
