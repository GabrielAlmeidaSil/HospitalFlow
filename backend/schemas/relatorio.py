from pydantic import BaseModel
from datetime import date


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