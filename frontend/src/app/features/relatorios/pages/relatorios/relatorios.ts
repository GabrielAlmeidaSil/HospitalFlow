import { Component, inject, OnInit, signal } from '@angular/core';
import { TabsModule } from 'primeng/tabs';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DecimalPipe } from '@angular/common';
import { forkJoin, finalize } from 'rxjs';

import {
  ResumoRelatorioResponse,
  EvolucaoAtendimentosResponse,
  TransferenciasPorsetorResponse,
  RelatorioOcorrenciaResponse
} from '../../models/relatorio.models';

import { RelatorioService } from '../../services/relatorio.service';
import { NotificacaoService } from '../../../../core/services/notificacao.service';

import { EvolucaoAtendimentos } from '../../components/evolucao-atendimentos/evolucao-atendimentos';
import { TransferenciasPorSetor } from '../../components/transferencias-por-setor/transferencias-por-setor';
import { RelatorioOcorrencias } from '../../components/relatorio-ocorrencias/relatorio-ocorrencias';


@Component({
  selector: 'app-relatorios',
  imports: [
    TabsModule,
    FormsModule,
    ButtonModule,
    DecimalPipe,
    EvolucaoAtendimentos,
    TransferenciasPorSetor,
    RelatorioOcorrencias
  ],
  templateUrl: './relatorios.html',
  styleUrl: './relatorios.scss',
})
export class Relatorios implements OnInit {

  // SERVICES

  relatoriosService = inject(RelatorioService);
  notificacao = inject(NotificacaoService);


  // ABAS

  tabs = [
    {
      icon: 'pi pi-wave-pulse',
      title: 'Atendimentos',
      value: 0
    },
    {
      icon: 'pi pi-exclamation-triangle',
      title: 'Ocorrências',
      value: 1
    }
  ];

  abaAtiva = signal<number>(0);


  // FILTROS E CARREGAMENTO

  dataInicio = signal('');
  dataFim = signal('');
  carregandoResumo = signal(false);


  // DADOS DE ATENDIMENTOS

  resumoRelatorio = signal<ResumoRelatorioResponse | null>(null);

  evolucaoAtendimentos = signal<EvolucaoAtendimentosResponse[]>([]);

  transferenciasPorSetor = signal<TransferenciasPorsetorResponse[]>([]);


  // DADOS DE OCORRÊNCIAS

  relatorioOcorrencias = signal<RelatorioOcorrenciaResponse | null>(null);


  // INICIALIZAÇÃO

  ngOnInit(): void {
    this.definirPeriodoInicial();
    this.carregarRelatorio();
  }


  // TROCAR ABA

  trocarAba(valor: string | number | undefined) {

    if (this.carregandoResumo()) {
      return;
    }

    if (valor !== 0 && valor !== 1) {
      return;
    }

    if (this.abaAtiva() === valor) {
      return;
    }

    this.abaAtiva.set(valor);
    this.carregarRelatorio();
  }


  // PERÍODO INICIAL

  definirPeriodoInicial() {

    const [dia, mes, ano] = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'America/Sao_Paulo',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(new Date()).split('/');

    this.dataInicio.set(`${ano}-${mes}-01`);
    this.dataFim.set(`${ano}-${mes}-${dia}`);
  }


  // LIMPAR FILTROS

  limparFiltros() {

    if (this.carregandoResumo()) {
      return;
    }

    this.definirPeriodoInicial();
    this.carregarRelatorio();
  }


  // CARREGAR RELATÓRIOS

  carregarRelatorio() {

    if (this.carregandoResumo()) {
      return;
    }

    const inicio = this.dataInicio();
    const fim = this.dataFim();

    if (!inicio || !fim) {

      this.notificacao.erro(
        'Informe o período no relatório.'
      );

      return;
    }

    if (inicio > fim) {

      this.notificacao.erro(
        'A data inicial não pode ser posterior à data final.'
      );

      return;
    }

    this.carregandoResumo.set(true);


    // LIMPAR RESULTADOS ANTERIORES

    this.resumoRelatorio.set(null);
    this.evolucaoAtendimentos.set([]);
    this.transferenciasPorSetor.set([]);
    this.relatorioOcorrencias.set(null);


    // RELATÓRIO DE ATENDIMENTOS

    if (this.abaAtiva() === 0) {

      forkJoin({
        resumo: this.relatoriosService.resumo(inicio, fim),

        evolucao: this.relatoriosService.evolucao(inicio, fim),

        transferencias: this.relatoriosService
          .transferenciaPorSetor(inicio, fim)
      })
      .pipe(
        finalize(() => this.carregandoResumo.set(false))
      )
      .subscribe({

        next: (resultado) => {

          this.resumoRelatorio.set(resultado.resumo);

          this.evolucaoAtendimentos.set(resultado.evolucao);

          this.transferenciasPorSetor.set(resultado.transferencias);
        },

        error: (erro) => {

          console.error('Erro ao carregar atendimentos:', erro);

          this.notificacao.erroHttp(
            erro,
            'Não foi possível carregar os atendimentos.'
          );
        }

      });

      return;
    }


    // RELATÓRIO DE OCORRÊNCIAS

    this.relatoriosService.ocorrencias(inicio, fim)
      .pipe(
        finalize(() => this.carregandoResumo.set(false))
      )
      .subscribe({

        next: (resultado) => {

          this.relatorioOcorrencias.set(resultado);
        },

        error: (erro) => {

          console.error('Erro ao carregar ocorrências:', erro);

          this.notificacao.erroHttp(
            erro,
            'Não foi possível carregar as ocorrências.'
          );
        }

      });

  }
}