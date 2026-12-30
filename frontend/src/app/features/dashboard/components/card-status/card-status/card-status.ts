import { Component, computed, input } from '@angular/core';
import { ResumoDashboardResponse } from '../../../models/dashboard.model';
import { LeitoResponse } from '../../../../leitos/models/leito.models';
import { ResumoOcorrenciasResponse } from '../../../../ocorrencias/models/ocorrencias.models';
import { Indicador, Indicadores } from '../../../../../shared/components/indicadores/indicadores';
import { coresGrafico } from '../../../../../shared/utils/graficos';

@Component({
  selector: 'app-card-status',
  imports: [Indicadores],
  templateUrl: './card-status.html',
  styleUrl: './card-status.scss',
})
export class CardStatus {

  resumo = input.required<ResumoDashboardResponse>();
  leitos = input<LeitoResponse[]>([]);
  ocorrencias = input.required<ResumoOcorrenciasResponse>();
  carregando = input(false);

  itens = computed<Indicador[]>(() => {
    const resumo = this.resumo();
    const ocorrencias = this.ocorrencias();
    const higienizacao = this.leitos().filter(leito => leito.status === 'higienizacao').length;

    return [
      {
        rotulo: 'Atendimentos ativos',
        valor: resumo.pacientes_em_atendimento,
        rota: '/atendimentos'
      },
      {
        rotulo: 'Leitos ocupados',
        valor: resumo.leitos_ocupados,
        detalhe: `de ${resumo.leitos_total}`,
        percentual: resumo.porcentagem_ocupacao,
        cor: coresGrafico.azul,
        rota: '/leitos',
        parametros: { status: 'ocupado' }
      },
      {
        rotulo: 'Leitos disponíveis',
        valor: resumo.leitos_disponiveis,
        cor: coresGrafico.verde,
        rota: '/leitos',
        parametros: { status: 'disponivel' }
      },
      {
        rotulo: 'Em higienização',
        valor: higienizacao,
        cor: coresGrafico.ambar,
        rota: '/leitos',
        parametros: { status: 'higienizacao' }
      },
      {
        rotulo: 'Ocorrências',
        valor: ocorrencias.abertas + ocorrencias.em_resolucao,
        detalhe: 'pendentes',
        cor: ocorrencias.criticas_pendentes > 0 ? coresGrafico.vermelho : undefined,
        rota: '/ocorrencias'
      },
      {
        rotulo: 'Altas hoje',
        valor: resumo.altas_hoje
      }
    ];
  });
}
