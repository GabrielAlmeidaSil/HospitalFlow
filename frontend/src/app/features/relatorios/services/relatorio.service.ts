import { Injectable, inject } from '@angular/core';
import { ResumoRelatorioResponse } from '../models/relatorio.models';
import { HttpClient } from '@angular/common/http';
import { EvolucaoAtendimentosResponse } from '../models/relatorio.models';
import { TransferenciasPorsetorResponse } from '../models/relatorio.models';

@Injectable({
  providedIn: 'root',
})
export class RelatorioService {

  private http = inject(HttpClient)

  private apiUrl = 'http://127.0.0.1:8000/relatorios'

  resumo(data_inicio: string, data_fim: string) {
    return this.http.get<ResumoRelatorioResponse>(
      `${this.apiUrl}/atendimentos/resumo`,
      { params: {data_inicio, data_fim} }
    );
  }

  evolucao(data_inicio: string, data_fim: string) {
    return this.http.get<EvolucaoAtendimentosResponse[]>(
      `${this.apiUrl}/atendimentos/evolucao`,
      { params: {data_inicio, data_fim} }
    );
  }

  transferenciaPorSetor(data_inicio: string, data_fim: string) {
    return this.http.get<TransferenciasPorsetorResponse[]>(
      `${this.apiUrl}/atendimentos/transferencias-por-setor`,
      {params: {data_inicio, data_fim} }
    )
  }

}
