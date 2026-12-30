import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AtendimentosRecentesResponse } from '../../../models/dashboard.model';
import { StatusAtendimentosRecentes } from '../../../models/dashboard.model';
import { TempoRelativoPipe } from '../../../../../shared/pipes/tempo-relativo.pipe';
import { EstadoVazio } from '../../../../../shared/components/estado-vazio/estado-vazio';

@Component({
  selector: 'app-ocorrencias-recentes',
  imports: [RouterLink, TempoRelativoPipe, EstadoVazio],
  templateUrl: './ocorrencias-recentes.html',
  styleUrl: './ocorrencias-recentes.scss',
})
export class OcorrenciasRecentes {

  atendimentosRecentes = input.required<AtendimentosRecentesResponse[]>()

  nomeStatus: Record<StatusAtendimentosRecentes, string> = {
    em_atendimento: 'Em atendimento',
    observacao: 'Em observação',
    internado: 'Internado',
    alta: 'Alta'
  };

  corStatus: Record<StatusAtendimentosRecentes, string> = {
    em_atendimento: 'selo-azul',
    observacao: 'selo-ambar',
    internado: 'selo-roxo',
    alta: 'selo-verde'
  };

}
