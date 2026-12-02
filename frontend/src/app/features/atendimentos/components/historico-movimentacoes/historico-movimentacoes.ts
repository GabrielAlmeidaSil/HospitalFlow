import { Component, input } from '@angular/core';
import { MovimentacaoAtendimentoResponse } from '../../models/atendimento.models';
import { TipoMovimentacao } from '../../models/atendimento.models';
import { DatePipe } from '@angular/common';
import { StatusAtendimento } from '../../models/atendimento.models';

interface ConfiguracaoMovimentacao {
  titulo: string;
  icone: string;
  classe: string;
  card: string;
}


@Component({
  selector: 'app-historico-movimentacoes',
  imports: [DatePipe],
  templateUrl: './historico-movimentacoes.html',
  styleUrl: './historico-movimentacoes.scss',
})


export class HistoricoMovimentacoes {

  movimentacoes = input.required<MovimentacaoAtendimentoResponse[]>();

  configuracoes: Record<TipoMovimentacao, ConfiguracaoMovimentacao> = {

    entrada: {
      titulo: 'Entrada hospitalar',
      icone: 'pi pi-sign-in',
      classe: 'bg-[#E5F4FD] text-[#046096]',
      card: 'bg-white border-gray-200'
    },

    transferencia: {
      titulo: 'Transferência',
      icone: 'pi pi-arrow-right-arrow-left',
      classe: 'bg-[#FFEFDC] text-[#DE6D10]',
      card: 'bg-white border-gray-200'
    },

    alteracao_status: {
      titulo: 'Alteração de status',
      icone: 'pi pi-pencil',
      classe: 'bg-[#F0E8FD] text-[#5201BF]',
      card: 'bg-white border-gray-200'
    },

    alta: {
      titulo: 'Alta hospitalar',
      icone: 'pi pi-check-circle',
      classe: 'bg-[#E7F7EF] text-[#0CA358]',
      card: 'bg-[#F3FBF6] border-[#CDEEDB]'
    }
  }


  statusLabels: Record<StatusAtendimento, string> = {
    em_atendimento: 'Em atendimento',
    observacao: 'Em observação',
    internado: 'Internado',
    alta: 'Alta hospitalar'
  }

}
