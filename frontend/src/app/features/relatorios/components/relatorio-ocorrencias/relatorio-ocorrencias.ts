import { Component, input, computed } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ChartModule } from 'primeng/chart';
import type { ChartData, ChartOptions } from 'chart.js';

import { RelatorioOcorrenciaResponse } from '../../models/relatorio.models';


type Prioridade =
  RelatorioOcorrenciaResponse['por_prioridade'][number]['prioridade'];


@Component({
  selector: 'app-relatorio-ocorrencias',
  imports: [
    ChartModule,
    DecimalPipe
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
      cor: '#199B59'
    },

    media: {
      label: 'Média',
      cor: '#046096'
    },

    alta: {
      label: 'Alta',
      cor: '#D17317'
    },

    critica: {
      label: 'Crítica',
      cor: '#DC2626'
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


  // OPÇÕES DO GRÁFICO DE PRIORIDADES

  opcoesPrioridades: ChartOptions<'doughnut'> = {

    responsive: true,
    maintainAspectRatio: false,
    cutout: '70%',

    plugins: {
      legend: {
        position: 'bottom'
      }
    }

  };


  // GRÁFICO DE OCORRÊNCIAS POR SETOR

  graficoSetores = computed<ChartData<'bar'>>(() => {

    const registros = this.dados().por_setor;

    return {

      labels: registros.map(item => item.setor),

      datasets: [
        {
          label: 'Ocorrências',

          data: registros.map(item => item.total),

          backgroundColor: '#046096',
          borderRadius: 6,
          maxBarThickness: 28
        }
      ]

    };

  });


  // OPÇÕES DO GRÁFICO DE SETORES

  opcoesSetores: ChartOptions<'bar'> = {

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