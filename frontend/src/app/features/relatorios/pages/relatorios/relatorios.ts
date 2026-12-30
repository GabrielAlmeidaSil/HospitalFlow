import { Component, inject, OnInit, signal } from '@angular/core';
import { TabsModule } from 'primeng/tabs';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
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
import { Indicadores } from '../../../../shared/components/indicadores/indicadores';
import { Esqueleto } from '../../../../shared/components/esqueleto/esqueleto';
import { EstadoVazio } from '../../../../shared/components/estado-vazio/estado-vazio';
import { DuracaoPipe } from '../../../../shared/pipes/duracao.pipe';
import { carregarFonteGrafico } from '../../../../shared/utils/graficos';
import { Periodo, mesAtual, mesPassado, periodoAnterior, ultimosDias } from '../../../../shared/utils/periodo';

@Component({
  selector: 'app-relatorios',
  imports: [
    TabsModule,
    FormsModule,
    ButtonModule,
    EvolucaoAtendimentos,
    TransferenciasPorSetor,
    RelatorioOcorrencias,
    Indicadores,
    Esqueleto,
    EstadoVazio,
    DuracaoPipe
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

  resumoAnterior = signal<ResumoRelatorioResponse | null>(null);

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


  // PERÍODO

  atalhos: { nome: string; periodo: () => Periodo }[] = [
    { nome: 'Hoje', periodo: () => ultimosDias(1) },
    { nome: '7 dias', periodo: () => ultimosDias(7) },
    { nome: '30 dias', periodo: () => ultimosDias(30) },
    { nome: 'Este mês', periodo: mesAtual },
    { nome: 'Mês passado', periodo: mesPassado }
  ];

  atalhoAtivo = signal('30 dias');

  definirPeriodoInicial() {
    const { inicio, fim } = ultimosDias(30);

    this.dataInicio.set(inicio);
    this.dataFim.set(fim);
    this.atalhoAtivo.set('30 dias');
  }

  aplicarAtalho(atalho: { nome: string; periodo: () => Periodo }) {

    if (this.carregandoResumo()) {
      return;
    }

    const { inicio, fim } = atalho.periodo();

    this.dataInicio.set(inicio);
    this.dataFim.set(fim);
    this.atalhoAtivo.set(atalho.nome);
    this.carregarRelatorio();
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
    this.resumoAnterior.set(null);
    this.evolucaoAtendimentos.set([]);
    this.transferenciasPorSetor.set([]);
    this.relatorioOcorrencias.set(null);


    // RELATÓRIO DE ATENDIMENTOS

    if (this.abaAtiva() === 0) {

      const anterior = periodoAnterior({ inicio, fim });

      forkJoin({
        fonte: carregarFonteGrafico(),

        anterior: this.relatoriosService.resumo(anterior.inicio, anterior.fim),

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

          this.resumoAnterior.set(resultado.anterior);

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