import { Component, computed, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { UsuarioResponse } from '../../../core/models/auth.models';
import { menuGestao, menuOperacao, nomeFuncao } from '../../menu-itens';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar {
  usuario = input<UsuarioResponse | null>(null);
  mostrarRelatorios = input(false);
  sair = output<void>();

  grupos = computed(() => [
    { titulo: 'Operação', itens: menuOperacao },
    ...(this.mostrarRelatorios() ? [{ titulo: 'Gestão', itens: menuGestao }] : [])
  ]);

  iniciais = computed(() => {
    const nomes = this.usuario()?.nome.trim().split(/\s+/) ?? [];
    const letras = nomes.length > 1 ? [nomes[0], nomes[nomes.length - 1]] : nomes;

    return letras.map(nome => nome.charAt(0).toUpperCase()).join('');
  });

  nomeFuncao = nomeFuncao;
}
