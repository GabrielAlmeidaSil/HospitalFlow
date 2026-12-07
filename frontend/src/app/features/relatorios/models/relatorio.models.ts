
//RELATÓRIOS ATENDIMENTOS
export interface ResumoRelatorioResponse {
    entradas: number;
    altas: number;
    tempo_medio_permanencia_horas: number | null;
    transferencias: number;
}


export interface EvolucaoAtendimentosResponse {
    dia: string;
    entradas: number;
    altas: number;
}


export interface TransferenciasPorsetorResponse {
    setor_id: number;
    setor: string;
    total: number;
}


//RELATÓRIOS OCORRÊNCIAS
export interface ResumoRelatorioOcorrenciasResponse {
    registradas: number
    resolvidas: number
    tempo_medio_resolucao_horas: number | null
    criticas_registradas: number
}

export type PrioridadeRelatorioOcorrencia = 
    'baixa' | 'media' | 'alta' | 'critica';


export interface OcorrenciaPorPrioridadeResponse {
    prioridade: PrioridadeRelatorioOcorrencia;
    total: number;
}

export interface OcorrenciaPorSetorResponse {
    setor_id: number;
    setor: string;
    total: number;
}

export interface RelatorioOcorrenciaResponse {
    resumo: ResumoRelatorioOcorrenciasResponse;
    por_prioridade: OcorrenciaPorPrioridadeResponse[];
    por_setor: OcorrenciaPorSetorResponse[];
}