from fastapi import APIRouter, Depends
from database import get_db
from sqlalchemy.orm import Session
from datetime import date
from schemas.relatorio import ResumoRelatorioAtendimento, EvolucaoAtendimentosRespostas, TransferenciasPorsetorResposta
from schemas.relatorio import RelatorioOcorrenciaResposta
from models.usuario import FuncaoUsuario
from dependencies import exigir_funcoes
from services.relatorio import resumo_relatorio_atendimentos_service, evolucao_atendimentos_service, transferencia_por_setor, relatorio_ocorrencias_service

router = APIRouter(
    prefix="/relatorios",
    tags=["Relatórios"],
    dependencies=[
        Depends(
            exigir_funcoes(
                FuncaoUsuario.administrador,
                FuncaoUsuario.gestor,
                FuncaoUsuario.visitante
            )
        )
    ]
)

""" RELATÓRIOS ATENDIMENTOS """
@router.get("/atendimentos/resumo", response_model=ResumoRelatorioAtendimento)
def resumo_relatorios(data_inicio: date, data_fim: date, db: Session = Depends(get_db)):
    return resumo_relatorio_atendimentos_service(
        data_inicio=data_inicio,
        data_fim=data_fim,
        db=db
    )


@router.get("/atendimentos/evolucao", response_model=list[EvolucaoAtendimentosRespostas])
def resumo_evolucao(data_inicio: date, data_fim: date, db: Session = Depends(get_db)):
    return evolucao_atendimentos_service(
        db=db,
        data_inicio=data_inicio,
        data_fim=data_fim
    )


@router.get("/atendimentos/transferencias-por-setor", response_model=list[TransferenciasPorsetorResposta])
def listar_transferencias_por_setor(data_inicio: date, data_fim: date, db: Session = Depends(get_db)):
    return transferencia_por_setor(
        db=db,
        data_inicio=data_inicio,
        data_fim=data_fim
    )


""" RELATÓRIOS OCORRÊNCIAS """
@router.get("/ocorrencias", response_model=RelatorioOcorrenciaResposta)
def relatorio_ocorrencias(data_inicio: date, data_fim: date, db: Session = Depends(get_db)):
    return relatorio_ocorrencias_service(
        db=db,
        data_inicio=data_inicio,
        data_fim=data_fim
    )
