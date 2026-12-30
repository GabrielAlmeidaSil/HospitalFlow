import { Component, inject, OnInit, signal, DestroyRef } from '@angular/core';
import { DashboardService } from '../../services/dashboard.service';
import { OcupacaoLeitos } from '../../components/ocupacao-leitos/ocupacao-leitos/ocupacao-leitos';
import { CardStatus } from '../../components/card-status/card-status/card-status';
import { OcorrenciasRecentes } from '../../components/ocorrencias-recentes/ocorrencias-recentes/ocorrencias-recentes';
import { StatusSetores } from '../../components/status-setores/status-setores/status-setores';
import { ResumoDashboardResponse, OcupacaoSetorResponse, DistribuicaoAtendimentosResponse, AtendimentosRecentesResponse } from '../../models/dashboard.model';
import { NotificacaoService } from '../../../../core/services/notificacao.service';
import { forkJoin, timer, exhaustMap, catchError, EMPTY, finalize, throwError, timeout, single } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { OcorrenciasPendentes } from '../../components/ocorrencias-pendentes/ocorrencias-pendentes';
import { StatusAtualizacao } from '../../components/status-atualizacao/status-atualizacao';
import { MovimentoSemana } from '../../components/movimento-semana/movimento-semana';
import { LeitoService } from '../../../leitos/services/leito.service';
import { LeitoResponse } from '../../../leitos/models/leito.models';
import { OcorrenciasService } from '../../../ocorrencias/services/ocorrencias.service';
import { OcorrenciaResponse, ResumoOcorrenciasResponse } from '../../../ocorrencias/models/ocorrencias.models';
import { Auth } from '../../../../core/services/auth';
import { Esqueleto } from '../../../../shared/components/esqueleto/esqueleto';
import { EstadoVazio } from '../../../../shared/components/estado-vazio/estado-vazio';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop'; 

@Component({
  selector: 'app-dashboard',
  imports: [
    OcupacaoLeitos,
    CardStatus,
    OcorrenciasRecentes,
    StatusSetores,
    OcorrenciasPendentes,
    MovimentoSemana,
    StatusAtualizacao,
    DatePipe,
    RouterLink,
    ButtonModule,
    Esqueleto,
    EstadoVazio
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {

  private dashboardService = inject(DashboardService);
  private leitoService = inject(LeitoService);
  private ocorrenciasService = inject(OcorrenciasService);
  private authService = inject(Auth);
  private notificacao = inject(NotificacaoService);
  private destroyRef = inject(DestroyRef);
  podeCadastrar = this.authService.podeCadastrar;
  podeVerRelatorios = this.authService.podeVerRelatorios;
  hoje = signal(new Date());

  private consultarDashboard() {
    return forkJoin({
      resumo: this.dashboardService.resumo(),
      setores: this.dashboardService.ocupacaoPorSetores(),
      distribuicao: this.dashboardService.distribuicaoAtendimentos(),
      atendimentos: this.dashboardService.atendimentosRecentes(),
      leitos: this.leitoService.listar({ ativo: true }),
      resumoOcorrencias: this.ocorrenciasService.resumo(),
      abertas: this.ocorrenciasService.listar({ status: 'aberta', tamanho_pagina: 100 }),
      emResolucao: this.ocorrenciasService.listar({ status: 'em_resolucao', tamanho_pagina: 100 })
    })
  }

  private iniciarAtualizacaoAutomatica() {

    timer(0, 30000).pipe(
      exhaustMap(() => {
        this.hoje.set(new Date());
        this.atualizando.set(true);

        return this.consultarDashboard().pipe(
          timeout(45000),

          catchError((erro) => {
            if (
              erro instanceof HttpErrorResponse &&
              (erro.status === 401 || erro.status === 403)
            ) {
              return throwError(() => erro);
            }

            console.error('Erro ao atualizar Dashboard:', erro);

            if (!this.falhaAtualizacao()) {
              if (erro instanceof HttpErrorResponse) {

                this.notificacao.erroHttp(
                  erro,
                  'Não foi possível atualizar o Dashboard.'
                );
              } else {
                this.notificacao.erro(
                  'Não foi possível concluir a atualização do Dashboard.'
                );
              }
            }

            this.falhaAtualizacao.set(true);

            return EMPTY;
          }),
          finalize(() => {
            this.atualizando.set(false);
          })
        );
      }),

      takeUntilDestroyed(this.destroyRef)
    ).subscribe({
      next: (resultado) => {
        this.resumo.set(resultado.resumo);
        this.ocupacaoPorSetores.set(resultado.setores);
        this.distribuicaoAtendimentos.set(resultado.distribuicao);
        this.atendimentosRecentes.set(resultado.atendimentos);
        this.leitos.set(resultado.leitos);
        this.resumoOcorrencias.set(resultado.resumoOcorrencias);
        this.ocorrenciasPendentes.set([
          ...resultado.abertas.items,
          ...resultado.emResolucao.items
        ]);

        this.ultimaAtualizacao.set(new Date());
        this.falhaAtualizacao.set(false);
      },
      error: (erro) => {
        this.atualizacaoInterrompida.set(true);
        this.falhaAtualizacao.set(true);
        console.error('Atualização interrompida:', erro);

        this.notificacao.erro(
          'A atualização automática foi interrompida.'
        );
      }
    });
  }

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
  leitos = signal<LeitoResponse[]>([])
  ocorrenciasPendentes = signal<OcorrenciaResponse[]>([])
  resumoOcorrencias = signal<ResumoOcorrenciasResponse>({
    abertas: 0,
    em_resolucao: 0,
    criticas_pendentes: 0,
    resolvidas_hoje: 0
  })
  atualizando = signal(false);
  falhaAtualizacao = signal(false);
  atualizacaoInterrompida = signal(false);
  ultimaAtualizacao = signal<Date | null>(null);
  

  ngOnInit(): void {
    this.iniciarAtualizacaoAutomatica();
  }

}
