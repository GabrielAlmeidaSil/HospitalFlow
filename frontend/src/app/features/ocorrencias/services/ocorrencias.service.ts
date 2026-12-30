import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CriarOcorrenciaRequest, FiltrosOcorrencia, ResolverOcorrenciaRequest, ResumoOcorrenciasResponse } from '../models/ocorrencias.models';
import { OcorrenciaResponse } from '../models/ocorrencias.models';
import { RespostaPaginada } from '../../../shared/models/paginacao.model';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class OcorrenciasService {

  private http = inject(HttpClient)
  private apiUrl = `${environment.apiUrl}/ocorrencias`;

  resumo() {
    return this.http.get<ResumoOcorrenciasResponse>(
      `${this.apiUrl}/resumo`
    );
  }

  listar(filtros: FiltrosOcorrencia) {

    const params: Record<string, string | number> = {};

    if(filtros.busca) {
      params['busca'] = filtros.busca;
    }

    if(filtros.setor_id !== undefined) {
      params['setor_id'] = filtros.setor_id;
    }

    if(filtros.prioridade) {
      params['prioridade'] = filtros.prioridade
    }

    if(filtros.status) {
      params['status'] = filtros.status;
    }

    params['pagina'] = filtros.pagina ?? 1;
    params['tamanho_pagina'] = filtros.tamanho_pagina ?? 10;

    return this.http.get<RespostaPaginada<OcorrenciaResponse>>(
      `${this.apiUrl}/`,
      { params }
    );
  }

  criar(dados: CriarOcorrenciaRequest) {
    return this.http.post<OcorrenciaResponse>(
      `${this.apiUrl}/`,
      dados
    );
  }

  assumir(id: number) {
    return this.http.patch<OcorrenciaResponse>(
      `${this.apiUrl}/${id}/assumir`,
      null
    )
  }

  devolver(id: number) {
    return this.http.patch<OcorrenciaResponse>(
      `${this.apiUrl}/${id}/devolver`,
      null
    )
  }

  resolver(id: number, dados: ResolverOcorrenciaRequest) {
    return this.http.patch<OcorrenciaResponse>(
      `${this.apiUrl}/${id}/resolver`,
      dados
    )
  }
}
