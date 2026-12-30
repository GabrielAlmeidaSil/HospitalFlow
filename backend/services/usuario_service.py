from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from schemas.usuario import CriarUsuario, LoginUsuario
from models.usuario import UsuarioDB, FuncaoUsuario
from security import gerar_senha_hash, verificar_senha
from exceptions import EmailJaCadastrado, EmailOuSenhaInvalido, VisitanteNaoEncontrado

def criar_usuario_service(db: Session, dados: CriarUsuario):
    comando = select(UsuarioDB).where(
        UsuarioDB.email == dados.email
    )

    email_existente = db.scalar(comando)

    if email_existente:
        raise EmailJaCadastrado()

    senha_hash = gerar_senha_hash(
        dados.senha
    )

    novo_usuario = UsuarioDB(
        nome=dados.nome,
        email=dados.email,
        senha_hash=senha_hash,
        funcao=dados.funcao.value
    )

    db.add(novo_usuario)
    try:
        db.commit()
    except IntegrityError:
        # OUTRA PESSOA USOU O MESMO EMAIL AO MESMO TEMPO
        db.rollback()
        raise EmailJaCadastrado()

    db.refresh(novo_usuario)

    return novo_usuario


def autenticar_usuario_service(db: Session, dados: LoginUsuario):
    comando = select(UsuarioDB).where(
        UsuarioDB.email == dados.email
    )

    usuario = db.scalar(comando)

    if not usuario:
        raise EmailOuSenhaInvalido()

    senha_correta = verificar_senha(
        senha=dados.senha,
        senha_hash=usuario.senha_hash
    )

    if not senha_correta:
        raise EmailOuSenhaInvalido()

    return usuario


def autenticar_visitante_service(db: Session):
    comando = select(UsuarioDB).where(
        UsuarioDB.funcao == FuncaoUsuario.visitante.value
    )

    visitante = db.scalar(comando)

    if not visitante:
        raise VisitanteNaoEncontrado()

    return visitante
