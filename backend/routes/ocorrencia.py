from fastapi import APIRouter, Depends, Query
from schemas.ocorrencia import CriarOcorrencia, RespostaOcorrencia, ResolverOcorrencia, ResumoOcorrencia
from schemas.paginacao import RespostaPaginada
from services.ocorrencia import criar_ocorrencia_service, listar_ocorrencia_service, assumir_ocorrencia_service, devolver_ocorrencia_service, resolver_ocorrencia_service, resumo_ocorrencia_service
from models.usuario import UsuarioDB
from dependencies import get_current_user
from sqlalchemy.orm import Session
from database import get_db
from models.ocorrencia import PrioridadeOcorrencia, StatusOcorrencia
from dependencies import get_current_user, exigir_funcoes
from models.usuario import FuncaoUsuario

router = APIRouter(
    prefix="/ocorrencias",
    tags=["Ocorrências"],
    dependencies=[Depends(get_current_user)]
)

@router.post("/", status_code=201, response_model=RespostaOcorrencia, dependencies=[Depends(exigir_funcoes(FuncaoUsuario("administrador"), FuncaoUsuario("operador")))])
def criar_ocorrencia(dados: CriarOcorrencia, db: Session = Depends(get_db), usuario_atual: UsuarioDB = Depends(get_current_user)):
    return criar_ocorrencia_service(
        db=db,
        dados=dados,
        usuario_id=usuario_atual.id
    )

@router.get("/", response_model=RespostaPaginada[RespostaOcorrencia], dependencies=[Depends(get_current_user)])
def listar_ocorrencia(
        busca: str | None = None, 
        setor_id: int | None = None, 
        prioridade: PrioridadeOcorrencia | None = None, 
        status: StatusOcorrencia | None = None, 
        db: Session = Depends(get_db),
        pagina: int = Query(default=1, ge=1),
        tamanho_pagina: int = Query(default=10, ge=1, le=100)
    ):
    return listar_ocorrencia_service(
        db=db,
        busca=busca,
        setor_id=setor_id,
        prioridade=prioridade,
        status=status,
        pagina=pagina,
        tamanho_pagina=tamanho_pagina
    )

@router.patch("/{ocorrencia_id}/assumir", response_model=RespostaOcorrencia, dependencies=[Depends(exigir_funcoes(FuncaoUsuario("administrador"), FuncaoUsuario("operador"), FuncaoUsuario("gestor")))])
def assumir_ocorrencia(ocorrencia_id: int, db: Session = Depends(get_db), usuario_atual: UsuarioDB = Depends(get_current_user)):
    return assumir_ocorrencia_service(
        db=db,
        ocorrencia_id=ocorrencia_id,
        usuario_id=usuario_atual.id
    )

@router.patch("/{ocorrencia_id}/devolver", response_model=RespostaOcorrencia, dependencies=[Depends(exigir_funcoes(FuncaoUsuario("administrador"), FuncaoUsuario("operador"), FuncaoUsuario("gestor")))])
def devolver_ocorrencia(ocorrencia_id: int, db: Session = Depends(get_db), usuario_atual: UsuarioDB = Depends(get_current_user)):
    return devolver_ocorrencia_service(
        db=db,
        ocorrencia_id=ocorrencia_id,
        usuario=usuario_atual
    )

@router.patch("/{ocorrencia_id}/resolver", response_model=RespostaOcorrencia, dependencies=[Depends(exigir_funcoes(FuncaoUsuario("administrador"), FuncaoUsuario("operador"), FuncaoUsuario("gestor")))])
def resolver_ocorrencia(ocorrencia_id: int, dados: ResolverOcorrencia, db: Session = Depends(get_db), usuario_atual: UsuarioDB = Depends(get_current_user)):
    return resolver_ocorrencia_service(
        db=db,
        ocorrencia_id=ocorrencia_id,
        dados=dados,
        usuario_id=usuario_atual.id
    )

@router.get("/resumo", response_model=ResumoOcorrencia)
def resumo_ocorrencias(db: Session = Depends(get_db)):
    return resumo_ocorrencia_service(db)