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
import { takeUntilDestroyed } from '@angular/core/rxjs-interop'; 

@Component({
  selector: 'app-dashboard',
  imports: [OcupacaoLeitos, CardStatus, OcorrenciasRecentes, StatusSetores, DatePipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {

  private dashboardService = inject(DashboardService);
  private notificacao = inject(NotificacaoService);
  private destroyRef = inject(DestroyRef);

  private consultarDashboard() {
    return forkJoin({
      resumo: this.dashboardService.resumo(),
      setores: this.dashboardService.ocupacaoPorSetores(),
      distribuicao: this.dashboardService.distribuicaoAtendimentos(),
      atendimentos: this.dashboardService.atendimentosRecentes()
    })
  }

  private iniciarAtualizacaoAutomatica() {

    timer(0, 30000).pipe(
      exhaustMap(() => {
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
  atualizando = signal(false);
  falhaAtualizacao = signal(false);
  atualizacaoInterrompida = signal(false);
  ultimaAtualizacao = signal<Date | null>(null);
  

  ngOnInit(): void {
    this.iniciarAtualizacaoAutomatica();
  }

}
