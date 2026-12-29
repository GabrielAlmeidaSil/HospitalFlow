from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from database import get_db
from schemas.pacientes import CriarPaciente, RespostaPaciente, AtualizarPaciente, AlterarSituacaoPaciente, ResumoPacientes, RespostaPacienteListagem
from schemas.paginacao import RespostaPaginada
from services.paciente_service import criar_paciente_service, listar_pacientes_service, atualizar_paciente_service, alterar_situacao_paciente_service, resumo_pacientes_service
from dependencies import get_current_user, exigir_funcoes
from models.usuario import FuncaoUsuario


router = APIRouter(
    prefix="/pacientes",
    tags=["Pacientes"],
    dependencies=[Depends(get_current_user)]
)


@router.get("/resumo", response_model=ResumoPacientes)
def resumo_pacientes(db: Session = Depends(get_db)):
    return resumo_pacientes_service(db=db)


@router.post("/", status_code=201, response_model=RespostaPaciente, dependencies=[Depends(exigir_funcoes(FuncaoUsuario("administrador"), FuncaoUsuario("operador")))])
def criar_paciente(dados: CriarPaciente, db: Session = Depends(get_db)):
    return criar_paciente_service(
        db=db,
        dados=dados
    )


@router.get("/", response_model=RespostaPaginada[RespostaPacienteListagem])
def listar_pacientes(
        busca: str | None = None, 
        ativo: bool | None = None, 
        db: Session = Depends(get_db),
        pagina: int = Query(default=1, ge=1), 
        tamanho_pagina: int = Query(default=10, ge=1, le=100)
    ):
    return listar_pacientes_service(
        db=db,
        busca=busca,
        ativo=ativo,
        pagina=pagina,
        tamanho_pagina=tamanho_pagina
    )


@router.patch("/{paciente_id}", response_model=RespostaPaciente, dependencies=[Depends(exigir_funcoes(FuncaoUsuario("administrador"), FuncaoUsuario("operador"), FuncaoUsuario("gestor")))])
def atualizar_paciente(paciente_id: int, dados: AtualizarPaciente, db: Session = Depends(get_db)):
    return atualizar_paciente_service(
        db=db,
        paciente_id=paciente_id,
        dados=dados
    )


@router.patch("/{paciente_id}/situacao", response_model=RespostaPaciente, dependencies=[Depends(exigir_funcoes(FuncaoUsuario("administrador"), FuncaoUsuario("operador"), FuncaoUsuario("gestor")))])
def atualizar_situacao_paciente(paciente_id: int, dados: AlterarSituacaoPaciente, db: Session = Depends(get_db)):
    return alterar_situacao_paciente_service(
        db=db,
        paciente_id=paciente_id,
        ativo=dados.ativo
    )

