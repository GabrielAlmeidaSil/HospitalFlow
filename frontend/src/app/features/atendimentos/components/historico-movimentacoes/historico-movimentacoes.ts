import { Component, input } from '@angular/core';
import { MovimentacaoAtendimentoResponse } from '../../models/atendimento.models';
import { TipoMovimentacao } from '../../models/atendimento.models';
import { LeitoResumoMovimentacao, SetorResumoMovimentacao } from '../../models/atendimento.models';
import { EstadoVazio } from '../../../../shared/components/estado-vazio/estado-vazio';
import { DatePipe } from '@angular/common';
import { StatusAtendimento } from '../../models/atendimento.models';

interface ConfiguracaoMovimentacao {
  titulo: string;
  icone: string;
  classe: string;
}


@Component({
  selector: 'app-historico-movimentacoes',
  imports: [DatePipe, EstadoVazio],
  templateUrl: './historico-movimentacoes.html',
  styleUrl: './historico-movimentacoes.scss',
})


export class HistoricoMovimentacoes {

  movimentacoes = input.required<MovimentacaoAtendimentoResponse[]>();

  configuracoes: Record<TipoMovimentacao, ConfiguracaoMovimentacao> = {

    entrada: {
      titulo: 'Entrada hospitalar',
      icone: 'pi pi-sign-in',
      classe: 'bg-[#E3EFFD] text-[#004A99]'
    },

    transferencia: {
      titulo: 'Transferência',
      icone: 'pi pi-arrow-right-arrow-left',
      classe: 'bg-[#FFE9D6] text-[#9A4306]'
    },

    alteracao_status: {
      titulo: 'Alteração de status',
      icone: 'pi pi-pencil',
      classe: 'bg-[#EFE8FD] text-[#5120A8]'
    },

    alta: {
      titulo: 'Alta hospitalar',
      icone: 'pi pi-check-circle',
      classe: 'bg-[#DFF5EC] text-[#0A6B4E]'
    }
  }


  statusLabels: Record<StatusAtendimento, string> = {
    em_atendimento: 'Em atendimento',
    observacao: 'Em observação',
    internado: 'Internado',
    alta: 'Alta hospitalar'
  }


  local(setor: SetorResumoMovimentacao | null, leito: LeitoResumoMovimentacao | null): string {
    if (!setor) {
      return 'Sem setor';
    }

    return leito ? `${setor.nome} (${leito.codigo})` : setor.nome;
  }

}
