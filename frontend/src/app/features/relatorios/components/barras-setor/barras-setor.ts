import { Component, input, computed } from '@angular/core';
import { ChartModule } from 'primeng/chart';
import type { ChartData, ChartOptions } from 'chart.js';
import { EstadoVazio } from '../../../../shared/components/estado-vazio/estado-vazio';
import { coresGrafico, eixoCategorias, eixoValores, tooltipGrafico } from '../../../../shared/utils/graficos';

@Component({
  selector: 'app-barras-setor',
  imports: [ChartModule, EstadoVazio],
  templateUrl: './barras-setor.html',
})
export class BarrasSetor {

  dados = input.required<{ setor: string; total: number }[]>();
  serie = input.required<string>();
  icone = input('pi pi-chart-bar');
  vazio = input.required<string>();

  altura = computed(() => `${this.dados().length * 44 + 40}px`);

  descricao = computed(() => `${this.serie()} por setor: ` +
    this.dados().map(item => `${item.setor} ${item.total}`).join(', ')
  );

  dadosGrafico = computed<ChartData<'bar'>>(() => ({

    labels: this.dados().map(item => item.setor),

    datasets: [
      {
        label: this.serie(),
        data: this.dados().map(item => item.total),
        backgroundColor: coresGrafico.azul,
        borderRadius: 4,
        maxBarThickness: 18
      }
    ]

  }));

  opcoes: ChartOptions<'bar'> = {

    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'y',

    plugins: {
      legend: {
        display: false
      },
      tooltip: tooltipGrafico
    },

    scales: {
      x: {
        ...eixoValores,
        suggestedMax: 4
      },
      y: eixoCategorias
    }

  };

}
