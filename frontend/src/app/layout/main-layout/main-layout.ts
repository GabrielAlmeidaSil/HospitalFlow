import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { Sidebar } from '../sidebar/sidebar/sidebar';
import { Header } from '../header/header/header';
import { MenuMobile } from '../menu-mobile/menu-mobile';
import { Auth } from '../../core/services/auth';

@Component({
  selector: 'app-main-layout',
  imports: [Sidebar, RouterOutlet, Header, MenuMobile],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss',
})
export class MainLayout implements OnInit {
  private authService = inject(Auth);
  private router = inject(Router);

  ehVisitante = this.authService.ehVisitante();
  usuario = this.authService.usuario;
  podeVerRelatorios = this.authService.podeVerRelatorios;

  ngOnInit() {
    this.authService.obter_usuario_atual().subscribe({
      next: (usuario) => {
        this.usuario.set(usuario);
      },
      error: (erro) => {
        console.error('Erro ao carregar usuário: ', erro);
      }
    });
  }

  sair() {
    this.authService.removerToken();
    this.router.navigate(['/login']);
  }
}
