import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EMPTY, catchError, exhaustMap, forkJoin, timer } from 'rxjs';
import { RelatorioService } from '../../../relatorios/services/relatorio.service';
import { EvolucaoAtendimentosResponse, ResumoRelatorioResponse } from '../../../relatorios/models/relatorio.models';
import { Esqueleto } from '../../../../shared/components/esqueleto/esqueleto';
import { EstadoVazio } from '../../../../shared/components/estado-vazio/estado-vazio';
import { ultimosDias } from '../../../../shared/utils/periodo';

@Component({
  selector: 'app-movimento-semana',
  imports: [DatePipe, RouterLink, Esqueleto, EstadoVazio],
  templateUrl: './movimento-semana.html',
})
export class MovimentoSemana implements OnInit {

  private relatorioService = inject(RelatorioService);
  private destroyRef = inject(DestroyRef);

  resumo = signal<ResumoRelatorioResponse | null>(null);
  dias = signal<EvolucaoAtendimentosResponse[]>([]);
  falha = signal(false);

  maiorValor = computed(() => Math.max(1, ...this.dias().flatMap(dia => [dia.entradas, dia.altas])));

  ngOnInit(): void {
    timer(0, 300000).pipe(
      exhaustMap(() => {
        const { inicio, fim } = ultimosDias(7);

        return forkJoin({
          resumo: this.relatorioService.resumo(inicio, fim),
          evolucao: this.relatorioService.evolucao(inicio, fim)
        }).pipe(
          catchError((erro) => {
            console.error('Erro ao carregar movimento da semana: ', erro);
            this.falha.set(true);

            return EMPTY;
          })
        );
      }),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(({ resumo, evolucao }) => {
      this.resumo.set(resumo);
      this.dias.set(evolucao);
      this.falha.set(false);
    });
  }

  altura(valor: number): string {
    return `${(valor / this.maiorValor()) * 100}%`;
  }
}
