import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { 
  ResumoRelatorioResponse, 
  EvolucaoAtendimentosResponse, 
  TransferenciasPorsetorResponse,
  RelatorioOcorrenciaResponse
} from '../models/relatorio.models';


@Injectable({
  providedIn: 'root',
})
export class RelatorioService {

  private http = inject(HttpClient)

  private apiUrl = `${environment.apiUrl}/relatorios`


  //RELATÓRIOS ATENDIMENTOS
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


  //RELATÓRIOS OCORRÊNCIAS
  ocorrencias(data_inicio: string, data_fim: string) {
    return this.http.get<RelatorioOcorrenciaResponse>(
      `${this.apiUrl}/ocorrencias`,
      {params: {data_inicio, data_fim}}
    );
  }

}
