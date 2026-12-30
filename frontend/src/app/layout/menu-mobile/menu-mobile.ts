import { Component, computed, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { DrawerModule } from 'primeng/drawer';
import { UsuarioResponse } from '../../core/models/auth.models';
import { menuGestao, menuOperacao, nomeFuncao } from '../menu-itens';

@Component({
  selector: 'app-menu-mobile',
  imports: [RouterLink, RouterLinkActive, DrawerModule],
  templateUrl: './menu-mobile.html',
  styleUrl: './menu-mobile.scss',
})
export class MenuMobile {
  usuario = input<UsuarioResponse | null>(null);
  mostrarRelatorios = input(false);
  sair = output<void>();

  itensPrincipais = menuOperacao.slice(0, 4);
  itensMais = computed(() => [
    ...menuOperacao.slice(4),
    ...(this.mostrarRelatorios() ? menuGestao : [])
  ]);

  nomeFuncao = nomeFuncao;
  maisAberto: boolean = false;
}
