from pydantic import BaseModel
from datetime import date
from models.ocorrencia import PrioridadeOcorrencia


""" RELATÓRIOS ATENDIMENTOS """
class ResumoRelatorioAtendimento(BaseModel):
    entradas: int
    altas: int
    tempo_medio_permanencia_horas: float | None
    transferencias: int


class EvolucaoAtendimentosRespostas(BaseModel):
    dia: date
    entradas: int
    altas: int


class TransferenciasPorsetorResposta(BaseModel):
    setor_id: int
    setor: str
    total: int


""" RELATÓRIOS OCORRÊNCIAS """
class ResumoRelatorioOcorrencias(BaseModel):
    registradas: int
    resolvidas: int
    tempo_medio_resolucao_horas: float | None
    criticas_registradas: int


class OcorrenciaPorPrioridadeResposta(BaseModel):
    prioridade: PrioridadeOcorrencia
    total: int


class OcorrenciaPorSetorResposta(BaseModel):
    setor_id: int
    setor: str
    total: int


class RelatorioOcorrenciaResposta(BaseModel):
    resumo: ResumoRelatorioOcorrencias
    por_prioridade: list[OcorrenciaPorPrioridadeResposta]
    por_setor: list[OcorrenciaPorSetorResposta]