from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from schemas.dashboard import ResumoDashboard, OcupacaoPorSetor, DistribuicaoAtendimentos, AtendimentosRecentes
from services.dashboard import resumo_dashboard_service, ocupacao_setores_service, distribuicao_atendimentos_service, atendimentos_recentes_service
from database import get_db
from dependencies import get_current_user


router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"],
    dependencies=[Depends(get_current_user)]
)

@router.get("/resumo", response_model=ResumoDashboard)
def resumo_dashboard(db: Session = Depends(get_db)):
    return resumo_dashboard_service(
        db=db
    )

@router.get("/ocupacao-setores", response_model=list[OcupacaoPorSetor])
def ocupacao_por_setor(db: Session = Depends(get_db)):
    return ocupacao_setores_service(
        db=db
    )

@router.get("/distribuicao-atendimentos", response_model=list[DistribuicaoAtendimentos])
def distribuicao_atendimentos(db: Session = Depends(get_db)):
    return distribuicao_atendimentos_service(
        db=db
    )


@router.get("/atendimentos-recentes", response_model=list[AtendimentosRecentes])
def atendimentos_recentes(db: Session = Depends(get_db)):
    return atendimentos_recentes_service(
        db=db
    )