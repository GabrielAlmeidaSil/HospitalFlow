from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session
from database import get_db
from exceptions import TokenInvalido, AcessoNegado
from models.usuario import UsuarioDB, FuncaoUsuario
from security import decodificar_token


bearer_scheme = HTTPBearer()

def get_current_user(
        credenciais: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
        db: Session = Depends(get_db)
) -> UsuarioDB:

    if credenciais is None:
        raise TokenInvalido()
    
    token = credenciais.credentials

    dados = decodificar_token(token)

    usuario_id = dados.get("sub")

    if not usuario_id:
        raise TokenInvalido()

    try:
        usuario_id = int(usuario_id)
    except (ValueError, TypeError):
        raise TokenInvalido()

    usuario = db.get(
        UsuarioDB,
        usuario_id
    )

    if not usuario:
        raise TokenInvalido

    return usuario


def exigir_funcoes(*funcoes: FuncaoUsuario):

    funcoes_permitidas = {
        funcao.value
        for funcao in funcoes
    }


    def verificar_funcao(usuario_atual: UsuarioDB = Depends(get_current_user)) -> UsuarioDB:

        if usuario_atual.funcao not in funcoes_permitidas:
            raise AcessoNegado()

        return usuario_atual

    return verificar_funcao