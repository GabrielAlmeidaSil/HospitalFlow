import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OcorrenciaResponse, StatusPrioridade } from '../../../ocorrencias/models/ocorrencias.models';
import { TempoRelativoPipe } from '../../../../shared/pipes/tempo-relativo.pipe';
import { EstadoVazio } from '../../../../shared/components/estado-vazio/estado-vazio';

@Component({
  selector: 'app-ocorrencias-pendentes',
  imports: [RouterLink, TempoRelativoPipe, EstadoVazio],
  templateUrl: './ocorrencias-pendentes.html',
})
export class OcorrenciasPendentes {

  ocorrencias = input.required<OcorrenciaResponse[]>();
  criticas = input(0);

  prioridades: Record<StatusPrioridade, { nome: string; selo: string; ordem: number }> = {
    critica: { nome: 'Crítica', selo: 'selo-vermelho', ordem: 0 },
    alta: { nome: 'Alta', selo: 'selo-laranja', ordem: 1 },
    media: { nome: 'Média', selo: 'selo-ambar', ordem: 2 },
    baixa: { nome: 'Baixa', selo: 'selo-neutro', ordem: 3 }
  };

  principais = computed(() => [...this.ocorrencias()]
    .sort((a, b) =>
      this.prioridades[a.prioridade].ordem - this.prioridades[b.prioridade].ordem ||
      Date.parse(a.data_abertura) - Date.parse(b.data_abertura)
    )
    .slice(0, 4)
  );
}
