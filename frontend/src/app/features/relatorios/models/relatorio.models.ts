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