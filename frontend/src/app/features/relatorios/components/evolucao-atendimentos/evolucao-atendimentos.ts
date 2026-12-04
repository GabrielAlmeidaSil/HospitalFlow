import { Component, input, computed } from '@angular/core';
import { ChartModule } from 'primeng/chart';
import type { ChartData, ChartOptions } from 'chart.js';
import { EvolucaoAtendimentosResponse } from '../../models/relatorio.models';

@Component({
  selector: 'app-evolucao-atendimentos',
  imports: [ChartModule],
  templateUrl: './evolucao-atendimentos.html',
  styleUrl: './evolucao-atendimentos.scss',
})
export class EvolucaoAtendimentos {

  dados = input.required<EvolucaoAtendimentosResponse[]>();


  dadosGrafico = computed<ChartData<'line'>>(() => {

    const registros = this.dados();

    return {

      labels: registros.map(item => {
        const [ano, mes, dia] = item.dia.split('-');

        return `${dia}/${mes}/${ano.slice(2)}`;
      }),

      datasets: [
        {
          label: 'Entradas',
          data: registros.map(item => item.entradas),
          borderColor: '#046096',
          backgroundColor: '#046096',
          tension: 0.3,
          borderWidth: 2
        },
        {
          label: 'Altas',
          data: registros.map(item => item.altas),
          borderColor: '#199B59',
          backgroundColor: '#199B59',
          tension: 0.3,
          borderWidth: 2
        }
      ]

    };

  });

  // CONFIGURAÇÕES VISUAIS DO GRÁFICO
  opcoes: ChartOptions<'line'> = {

    responsive: true,
    maintainAspectRatio: false,

    plugins: {
      legend: {
        position: 'top'
      }
    },

    scales: {
      x: {
        grid: {
          display: false
        }
      },

      y: {
        beginAtZero: true,

        ticks: {
          precision: 0
        }
      }
    }

  };

}
