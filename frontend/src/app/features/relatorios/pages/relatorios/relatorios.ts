import { Component, inject, OnInit, signal } from '@angular/core';
import { TabsModule } from 'primeng/tabs';
import { ResumoRelatorioResponse, EvolucaoAtendimentosResponse, TransferenciasPorsetorResponse } from '../../models/relatorio.models';
import { RelatorioService } from '../../services/relatorio.service';
import { NotificacaoService } from '../../../../core/services/notificacao.service';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DecimalPipe } from '@angular/common';
import { forkJoin } from 'rxjs';
import { EvolucaoAtendimentos } from '../../components/evolucao-atendimentos/evolucao-atendimentos';
import { TransferenciasPorSetor } from '../../components/transferencias-por-setor/transferencias-por-setor';


@Component({
  selector: 'app-relatorios',
  imports: [
    TabsModule,
    FormsModule,
    ButtonModule,
    DecimalPipe,
    EvolucaoAtendimentos,
    TransferenciasPorSetor
  ],
  templateUrl: './relatorios.html',
  styleUrl: './relatorios.scss',
})
export class Relatorios implements OnInit {

  tabs = [
    {
      icon: 'pi pi-wave-pulse',
      title: 'Atendimentos',
      value: '0'
    },
    {
      icon: 'pi pi-exclamation-triangle',
      title: 'Ocorrências',
      value: '1'
    }
  ]

  dataInicio = signal('');
  dataFim = signal('');
  carregandoResumo = signal(false);

  
  resumoRelatorio = signal<ResumoRelatorioResponse | null>(null);
  evolucaoAtendimentos = signal<EvolucaoAtendimentosResponse[]>([]);
  transferenciasPorSetor = signal<TransferenciasPorsetorResponse[]>([]);
  
  relatoriosService = inject(RelatorioService)
  notificacao = inject(NotificacaoService)

  ngOnInit(): void {
    this.definirPeriodoInicial();
    this.carregarResumo();
  }


  definirPeriodoInicial() {
    const [dia, mes, ano] = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'America/Sao_paulo',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(new Date()).split('/');

    this.dataInicio.set(`${ano}-${mes}-01`);
    this.dataFim.set(`${ano}-${mes}-${dia}`);
  }


  limparFiltros() {
    this.definirPeriodoInicial();
    this.carregarResumo();
  }
  
  carregarResumo() {

    if (this.carregandoResumo()) {
      return;
    }

    const inicio = this.dataInicio();
    const fim = this.dataFim();

    if (!inicio || !fim) {
      this.notificacao.erro('Informe o período no relatório.');
      return;
    }

    if (inicio > fim) {
      this.notificacao.erro(
        'A data inicial não pode ser posterior à data final.'
      );
      return;
    }

    this.carregandoResumo.set(true);

    this.resumoRelatorio.set(null);
    this.evolucaoAtendimentos.set([]);
    this.transferenciasPorSetor.set([]);


    forkJoin({
      resumo: this.relatoriosService.resumo(inicio, fim),
      evolucao: this.relatoriosService.evolucao(inicio, fim),
      transferencias: this.relatoriosService.transferenciaPorSetor(inicio, fim)
    }).subscribe({

      next: (resultado) => {
        this.resumoRelatorio.set(resultado.resumo);
        this.evolucaoAtendimentos.set(resultado.evolucao);
        this.transferenciasPorSetor.set(resultado.transferencias);

        this.carregandoResumo.set(false);
      },

      error: (erro) => {
        this.carregandoResumo.set(false);
        console.error('Erro ao carregar relatórios:', erro);

        this.notificacao.erroHttp(erro, 'Não foi possível carregar os relatórios.');
      }

    });
  }
}
