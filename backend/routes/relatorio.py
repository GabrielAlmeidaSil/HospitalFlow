from fastapi import APIRouter, Depends
from database import get_db
from sqlalchemy.orm import Session
from datetime import date
from schemas.relatorio import ResumoRelatorioAtendimento, EvolucaoAtendimentosRespostas, TransferenciasPorsetorResposta
from dependencies import get_current_user
from services.relatorio import resumo_relatorio_atendimentos_service, evolucao_atendimentos_service, transferencia_por_setor

router = APIRouter(
    prefix="/relatorios",
    tags=["Relatórios"]
)


@router.get("/atendimentos/resumo", response_model=ResumoRelatorioAtendimento, dependencies=[Depends(get_current_user)])
def resumo_relatorios(data_inicio: date, data_fim: date, db: Session = Depends(get_db)):
    return resumo_relatorio_atendimentos_service(
        data_inicio=data_inicio,
        data_fim=data_fim,
        db=db
    )


@router.get("/atendimentos/evolucao", response_model=list[EvolucaoAtendimentosRespostas], dependencies=[Depends(get_current_user)])
def resumo_evolucao(data_inicio: date, data_fim: date, db: Session = Depends(get_db)):
    return evolucao_atendimentos_service(
        db=db,
        data_inicio=data_inicio,
        data_fim=data_fim
    )


@router.get("/atendimentos/transferencias-por-setor", response_model=list[TransferenciasPorsetorResposta], dependencies=[Depends(get_current_user)])
def listar_transferencias_por_setor(data_inicio: date, data_fim: date, db: Session = Depends(get_db)):
    return transferencia_por_setor(
        db=db,
        data_inicio=data_inicio,
        data_fim=data_fim
    )
