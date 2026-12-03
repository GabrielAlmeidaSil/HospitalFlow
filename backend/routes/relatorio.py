from fastapi import APIRouter, Depends
from database import get_db
from sqlalchemy.orm import Session
from datetime import date
from schemas.relatorio import ResumoRelatorioAtendimento
from dependencies import get_current_user
from services.relatorio import resumo_relatorio_atendimentos_service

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
