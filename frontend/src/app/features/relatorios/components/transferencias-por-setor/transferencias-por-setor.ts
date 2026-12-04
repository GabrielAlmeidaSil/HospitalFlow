import { Component, input, computed } from '@angular/core';
import { ChartModule } from 'primeng/chart';
import type { ChartData, ChartOptions } from 'chart.js';
import { TransferenciasPorsetorResponse } from '../../models/relatorio.models';

@Component({
  selector: 'app-transferencias-por-setor',
  imports: [ChartModule],
  templateUrl: './transferencias-por-setor.html',
  styleUrl: './transferencias-por-setor.scss',
})
export class TransferenciasPorSetor {

  dados = input.required<TransferenciasPorsetorResponse[]>();

  dadosGrafico = computed<ChartData<'bar'>>(() => {

    const registros = this.dados();

    return {

      labels: registros.map(item => item.setor),

      datasets: [
        {
          label: 'Transferências',
          data: registros.map(item => item.total),
          backgroundColor: '#046096',
          borderRadius: 6,
          maxBarThickness: 28
        }
      ]

    };

  });

  opcoes: ChartOptions<'bar'> = {

    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'y',

    plugins: {
      legend: {
        display: false
      }
    },

    scales: {
      x: {
        beginAtZero: true,

        ticks: {
          precision: 0
        }
      },

      y: {
        grid: {
          display: false
        }
      }
    }

  };

}