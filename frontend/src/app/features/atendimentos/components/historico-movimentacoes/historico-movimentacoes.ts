import { Component, input } from '@angular/core';
import { MovimentacaoAtendimentoResponse } from '../../models/atendimento.models';

@Component({
  selector: 'app-historico-movimentacoes',
  imports: [],
  templateUrl: './historico-movimentacoes.html',
  styleUrl: './historico-movimentacoes.scss',
})
export class HistoricoMovimentacoes {

  movimentacoes = input.required<MovimentacaoAtendimentoResponse[]>();

}
