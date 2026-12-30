from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from schemas.usuario import LoginUsuario, RespostaLogin, RespostaUsuario
from services.usuario_service import autenticar_usuario_service, autenticar_visitante_service
from services.limite_login import registrar_tentativa_login, limpar_tentativas_login
from security import criar_token_acesso
from dependencies import get_current_user
from models.usuario import UsuarioDB

router = APIRouter(
    prefix="/auth",
    tags=["Autenticação"]
)


@router.post("/login", response_model=RespostaLogin)
def autenticar_usuario(dados: LoginUsuario, db: Session = Depends(get_db)):

    registrar_tentativa_login(dados.email)

    usuario_logado = autenticar_usuario_service(
        db=db,
        dados=dados
    )

    limpar_tentativas_login(dados.email)

    token = criar_token_acesso(
        usuario_id=usuario_logado.id
    )

    return {
        "access_token": token,
        "token_type": "bearer"
    }


@router.post("/visitante", response_model=RespostaLogin)
def autenticar_visitante(db: Session = Depends(get_db)):

    visitante = autenticar_visitante_service(db=db)

    token = criar_token_acesso(
        usuario_id=visitante.id
    )

    return {
        "access_token": token,
        "token_type": "bearer"
    }


@router.get("/me", response_model=RespostaUsuario)
def usuario_atual(usuario: UsuarioDB = Depends(get_current_user)):
    return usuario