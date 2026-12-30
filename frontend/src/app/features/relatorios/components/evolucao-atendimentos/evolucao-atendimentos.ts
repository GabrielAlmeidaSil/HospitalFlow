import { Component, input, computed } from '@angular/core';
import { ChartModule } from 'primeng/chart';
import type { ChartData, ChartOptions } from 'chart.js';
import { EvolucaoAtendimentosResponse } from '../../models/relatorio.models';
import { EstadoVazio } from '../../../../shared/components/estado-vazio/estado-vazio';
import { coresGrafico, eixoCategorias, eixoValores, legendaGrafico, tooltipGrafico } from '../../../../shared/utils/graficos';

@Component({
  selector: 'app-evolucao-atendimentos',
  imports: [ChartModule, EstadoVazio],
  templateUrl: './evolucao-atendimentos.html',
  styleUrl: './evolucao-atendimentos.scss',
})
export class EvolucaoAtendimentos {

  dados = input.required<EvolucaoAtendimentosResponse[]>();

  temRegistros = computed(() => this.dados().some(item => item.entradas > 0 || item.altas > 0));

  tipo = computed<'bar' | 'line'>(() => this.dados().length <= 14 ? 'bar' : 'line');

  dadosGrafico = computed<ChartData<'bar' | 'line'>>(() => {

    const registros = this.dados();

    return {

      labels: registros.map(item => {
        const [, mes, dia] = item.dia.split('-');

        return `${dia}/${mes}`;
      }),

      datasets: [
        this.montarSerie('Entradas', registros.map(item => item.entradas), coresGrafico.azul),
        this.montarSerie('Altas', registros.map(item => item.altas), coresGrafico.verde)
      ]

    };

  });

  private montarSerie(label: string, data: number[], cor: string) {
    return {
      label,
      data,
      borderColor: cor,
      backgroundColor: cor,
      borderWidth: this.tipo() === 'line' ? 2 : 0,
      borderRadius: 3,
      maxBarThickness: 18,
      cubicInterpolationMode: 'monotone' as const,
      pointRadius: 0,
      pointHoverRadius: 4,
      pointHitRadius: 12
    };
  }

  // CONFIGURAÇÕES VISUAIS DO GRÁFICO
  opcoes: ChartOptions<'bar' | 'line'> = {

    responsive: true,
    maintainAspectRatio: false,

    interaction: {
      mode: 'index',
      intersect: false
    },

    plugins: {
      legend: legendaGrafico,
      tooltip: tooltipGrafico
    },

    scales: {
      x: {
        ...eixoCategorias,
        ticks: {
          ...eixoCategorias.ticks,
          maxRotation: 0,
          autoSkipPadding: 16
        }
      },
      y: {
        ...eixoValores,
        suggestedMax: 4
      }
    }

  };

}
