import pytest 
from pydantic import ValidationError
from schemas.usuario import CriarUsuario
from models.usuario import FuncaoUsuario

@pytest.fixture
def dados_usuario():
    return {
        "nome": "Gabriel Teste",
        "email": "gabriel@example.com",
        "senha": "SenhaTeste123"
    }


def test_criar_usuario_valido(dados_usuario):
    usuario = CriarUsuario(**dados_usuario)

    assert usuario.nome == dados_usuario["nome"]
    assert usuario.email == dados_usuario["email"]
    assert usuario.senha == dados_usuario["senha"]


def test_nome_usuario_invalido(dados_usuario):
    dados_usuario["nome"] = "oi"

    with pytest.raises(ValidationError):
        CriarUsuario(**dados_usuario)


def test_email_invalido(dados_usuario):
    dados_usuario["email"] = "emailsemarroba.com.br"

    with pytest.raises(ValidationError):
        CriarUsuario(**dados_usuario)


def test_senha_curta(dados_usuario):
    dados_usuario["senha"] = "senha1"

    with pytest.raises(ValidationError):
        CriarUsuario(**dados_usuario)


def test_senha_muito_grande(dados_usuario):
    dados_usuario["senha"] = "a" * 101

    with pytest.raises(ValidationError):
        CriarUsuario(**dados_usuario)


def test_cadastrar_usuario(client_admin, dados_usuario):
    resposta = client_admin.post(
        "/usuarios/",
        json=dados_usuario
    )

    assert resposta.status_code == 201

    usuario = resposta.json()

    assert usuario["id"] > 0
    assert usuario["nome"] == dados_usuario["nome"]
    assert usuario["email"] == dados_usuario["email"]


def test_email_duplicado(client_admin, dados_usuario):
    primeira_resposta = client_admin.post(
        "/usuarios/",
        json=dados_usuario
    )

    assert primeira_resposta.status_code == 201

    segunda_resposta = client_admin.post(
        "usuarios/",
        json=dados_usuario
    )

    assert segunda_resposta.status_code ==409
    assert "detail" in segunda_resposta.json()


def test_usuario_funcao_padrao(client_admin, dados_usuario):
    resposta = client_admin.post(
        "/usuarios/",
        json=dados_usuario
    )

    assert resposta.status_code == 201

    usuario = resposta.json()

    assert usuario["funcao"] == FuncaoUsuario.operador.value



def test_resposta_nao_expoe_senha(client_admin, dados_usuario):

    resposta = client_admin.post(
        "/usuarios/",
        json=dados_usuario
    )

    assert resposta.status_code == 201

    usuario = resposta.json()

    assert "senha" not in usuario
    assert "senha_hash" not in usuario




