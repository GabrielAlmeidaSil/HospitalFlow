import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { 
  PacienteResponse,
  CriarPacienteRequest,
  AtualizarPacienteRequest,
  FiltrosPaciente,
  ResumoPacientesResponse,
  PacienteListagemResponse
} from '../models/paciente.models';
import { RespostaPaginada } from '../../../shared/models/paginacao.model';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class Paciente {

  private http = inject(HttpClient)

  private apiUrl = `${environment.apiUrl}/pacientes`;

  listar(filtros: FiltrosPaciente = {}) {
    const params: Record<
      string,
      string | boolean | number 
    > = {};

    if (filtros.busca) {
      params['busca'] = filtros.busca
    }

    if (filtros.ativo !== undefined) {
      params['ativo'] = filtros.ativo
    }

    params['pagina'] = filtros.paginas ?? 1;
    params['tamanho_pagina'] = filtros.total_pagina ?? 10;

    return this.http.get<RespostaPaginada<PacienteListagemResponse>>(
      `${this.apiUrl}/`,
      { params }
    );
  }


  criar(dados: CriarPacienteRequest) {
    return this.http.post<PacienteResponse>(
      `${this.apiUrl}/`,
      dados
    );
  }

  
  editar(id: number, dados: AtualizarPacienteRequest) {
    return this.http.patch<PacienteResponse>(
      `${this.apiUrl}/${id}`,
      dados
    );
  }


  alterarSituacao(id: number, ativo: boolean) {
    return this.http.patch<PacienteResponse>(
      `${this.apiUrl}/${id}/situacao`,
      { ativo }
    );
  }


  resumo() {
    return this.http.get<ResumoPacientesResponse>(
      `${this.apiUrl}/resumo`
    )
  }
}
