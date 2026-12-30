import { Component, input, computed } from '@angular/core';
import { ChartModule } from 'primeng/chart';
import type { ChartData, ChartOptions } from 'chart.js';

import { RelatorioOcorrenciaResponse } from '../../models/relatorio.models';
import { Indicadores } from '../../../../shared/components/indicadores/indicadores';
import { BarrasSetor } from '../barras-setor/barras-setor';
import { EstadoVazio } from '../../../../shared/components/estado-vazio/estado-vazio';
import { DuracaoPipe } from '../../../../shared/pipes/duracao.pipe';
import { tooltipGrafico } from '../../../../shared/utils/graficos';


type Prioridade =
  RelatorioOcorrenciaResponse['por_prioridade'][number]['prioridade'];


@Component({
  selector: 'app-relatorio-ocorrencias',
  imports: [
    ChartModule,
    Indicadores,
    BarrasSetor,
    EstadoVazio,
    DuracaoPipe
  ],
  templateUrl: './relatorio-ocorrencias.html',
  styleUrl: './relatorio-ocorrencias.scss',
})
export class RelatorioOcorrencias {

  // DADOS RECEBIDOS DO COMPONENTE PAI

  dados = input.required<RelatorioOcorrenciaResponse>();


  // CONFIGURAÇÃO DAS PRIORIDADES

  prioridades: Record<
    Prioridade,
    { label: string; cor: string }
  > = {

    baixa: {
      label: 'Baixa',
      cor: '#9AA8BC'
    },

    media: {
      label: 'Média',
      cor: '#E8A317'
    },

    alta: {
      label: 'Alta',
      cor: '#E8751A'
    },

    critica: {
      label: 'Crítica',
      cor: '#D93636'
    }

  };


  // GRÁFICO DE PRIORIDADES

  graficoPrioridades = computed<ChartData<'doughnut'>>(() => {

    const registros = this.dados().por_prioridade;

    return {

      labels: registros.map(
        item => this.prioridades[item.prioridade].label
      ),

      datasets: [
        {
          data: registros.map(item => item.total),

          backgroundColor: registros.map(
            item => this.prioridades[item.prioridade].cor
          ),

          borderWidth: 2,
          borderColor: '#FFFFFF',
          hoverOffset: 6
        }
      ]

    };

  });


  legendaPrioridades = computed(() => this.dados().por_prioridade.map(item => ({
    ...this.prioridades[item.prioridade],
    total: item.total
  })));


  // OPÇÕES DO GRÁFICO DE PRIORIDADES

  opcoesPrioridades: ChartOptions<'doughnut'> = {

    responsive: true,
    maintainAspectRatio: false,
    cutout: '74%',

    plugins: {
      legend: {
        display: false
      },
      tooltip: tooltipGrafico
    }

  };

}
