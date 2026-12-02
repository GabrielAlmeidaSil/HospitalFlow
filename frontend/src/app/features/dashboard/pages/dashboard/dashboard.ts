import { Component, inject, OnInit, signal } from '@angular/core';
import { DashboardService } from '../../services/dashboard.service';
import { OcupacaoLeitos } from '../../components/ocupacao-leitos/ocupacao-leitos/ocupacao-leitos';
import { CardStatus } from '../../components/card-status/card-status/card-status';
import { OcorrenciasRecentes } from '../../components/ocorrencias-recentes/ocorrencias-recentes/ocorrencias-recentes';
import { StatusSetores } from '../../components/status-setores/status-setores/status-setores';
import { ResumoDashboardResponse, OcupacaoSetorResponse, DistribuicaoAtendimentosResponse, AtendimentosRecentesResponse } from '../../models/dashboard.model';
import { NotificacaoService } from '../../../../core/services/notificacao.service';

@Component({
  selector: 'app-dashboard',
  imports: [OcupacaoLeitos, CardStatus, OcorrenciasRecentes, StatusSetores],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {

  private dashboardService = inject(DashboardService)
  private notificacao = inject(NotificacaoService)

  resumo = signal<ResumoDashboardResponse>({
    leitos_total: 0,
    leitos_ocupados: 0,
    leitos_disponiveis: 0,
    porcentagem_ocupacao: 0,
    pacientes_em_atendimento: 0,
    altas_hoje: 0
  })

  ocupacaoPorSetores = signal<OcupacaoSetorResponse[]>([])
  distribuicaoAtendimentos = signal<DistribuicaoAtendimentosResponse[]>([])
  atendimentosRecentes = signal<AtendimentosRecentesResponse[]>([])
  

  ngOnInit(): void {
    this.carregarResumo()
    this.carregarOcupacaoPorSetores()
    this.carregarDistribuicaoAtendimentos()
    this.carregarAtendimentosRecentes()
  }

  carregarResumo() {
    this.dashboardService.resumo().subscribe({
      next: (resumo_dashboard) => {
        this.resumo.set(resumo_dashboard)
      },

      error: (erro) => {
        console.error('Erro ao carregar o Dashboard: ', erro)
        this.notificacao.erroHttp(erro, 'Não foi possível carregar o Dashboard.')
      }
    });
  }


  carregarOcupacaoPorSetores() {
    this.dashboardService.ocupacaoPorSetores().subscribe({
      next: (setores_ocupados) => {
        this.ocupacaoPorSetores.set(setores_ocupados)
      },

      error: (erro) => {
        console.error('Erro ao carregar os setores ocupados: ', erro)
        this.notificacao.erroHttp(erro, 'Não foi possível carregar os setores ocupados.')
      }
    });
  }


  carregarDistribuicaoAtendimentos() {
    this.dashboardService.distribuicaoAtendimentos().subscribe({
      next: (distribuicao) => {
        this.distribuicaoAtendimentos.set(distribuicao)
      },

      error: (erro) => {
        console.error('Erro ao carregar distribuicao de atendimentos: ', erro)
        this.notificacao.erroHttp(erro, 'Não foi possível carregar a distribuição de atendimentos.')
      }
    });
  }


  carregarAtendimentosRecentes() {
    this.dashboardService.atendimentosRecentes().subscribe({
      next: (atendimentos) => {
        this.atendimentosRecentes.set(atendimentos)
      },

      error: (erro) => {
        console.error('Erro ao carregar os atendimentos recentes: ', erro)
        this.notificacao.erroHttp(erro, 'Não foi possível carregar os atendimentos recentes.')
      }
    });
  }

}
