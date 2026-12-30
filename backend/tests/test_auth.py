import pytest
from sqlalchemy.orm import Session
from models.usuario import UsuarioDB, FuncaoUsuario
from security import gerar_senha_hash
from services import limite_login


@pytest.fixture
def dados_login():
    return {
        "email": "login@example.com",
        "senha": "SenhaTeste123"
    }


@pytest.fixture
def usuario_cadastrado(conexao, dados_login):
    usuario = UsuarioDB(
        nome="Usuario Login",
        email=dados_login["email"],
        senha_hash=gerar_senha_hash(dados_login["senha"]),
        funcao=FuncaoUsuario.operador.value
    )

    with Session(
        bind=conexao,
        expire_on_commit=False,
        join_transaction_mode="create_savepoint"
    ) as db:
        db.add(usuario)
        db.commit()

    return usuario


def test_login_valido(client, usuario_cadastrado, dados_login):
    resposta = client.post(
        "/auth/login",
        json=dados_login
    )

    assert resposta.status_code == 200, resposta.text

    login = resposta.json()

    assert login["access_token"]
    assert login["token_type"] == "bearer"


def test_login_senha_incorreta(client, usuario_cadastrado, dados_login):
    dados_login["senha"] = "SenhaErrada123"

    resposta = client.post(
        "/auth/login",
        json=dados_login
    )

    assert resposta.status_code == 401
    assert resposta.json()["detail"] == "Email ou senha inválidos"


def test_login_email_inexistente(client, dados_login):
    dados_login["email"] = "naoexiste@example.com"

    resposta = client.post(
        "/auth/login",
        json=dados_login
    )

    assert resposta.status_code == 401
    assert resposta.json()["detail"] == "Email ou senha inválidos"


def test_consultar_usuario_autenticado(client, usuario_cadastrado, dados_login):
    login = client.post(
        "/auth/login",
        json=dados_login
    )

    assert login.status_code == 200, login.text

    token = login.json()["access_token"]

    resposta = client.get(
        "/auth/me",
        headers={"Authorization": f"Bearer {token}"}
    )

    assert resposta.status_code == 200, resposta.text

    usuario = resposta.json()

    assert usuario["id"] == usuario_cadastrado.id
    assert usuario["nome"] == usuario_cadastrado.nome
    assert usuario["email"] == usuario_cadastrado.email


def test_consultar_usuario_sem_token(client):
    resposta = client.get("/auth/me")

    assert resposta.status_code == 401


def test_consultar_usuario_token_invalido(client):
    resposta = client.get(
        "/auth/me",
        headers={"Authorization": "Bearer token-invalido"}
    )

    assert resposta.status_code == 401
    assert resposta.json()["detail"] == "Token inválido"


def test_login_bloqueia_depois_de_cinco_erros(client, usuario_cadastrado, dados_login):
    senha_errada = {**dados_login, "senha": "SenhaErrada123"}

    for _ in range(5):
        assert client.post("/auth/login", json=senha_errada).status_code == 401

    # NEM A SENHA CERTA ENTRA ENQUANTO ESTIVER BLOQUEADO
    resposta = client.post("/auth/login", json=dados_login)

    assert resposta.status_code == 429
    assert resposta.json()["detail"] == "Muitas tentativas de login. Aguarde 5 minutos e tente novamente."

    outro_email = client.post(
        "/auth/login",
        json={**senha_errada, "email": "outro@example.com"}
    )

    assert outro_email.status_code == 401


def test_login_volta_depois_do_tempo(client, usuario_cadastrado, dados_login, monkeypatch):
    senha_errada = {**dados_login, "senha": "SenhaErrada123"}

    for _ in range(5):
        client.post("/auth/login", json=senha_errada)

    assert client.post("/auth/login", json=dados_login).status_code == 429

    depois = limite_login.monotonic() + limite_login.JANELA_SEGUNDOS + 1
    monkeypatch.setattr(limite_login, "monotonic", lambda: depois)

    assert client.post("/auth/login", json=dados_login).status_code == 200


def test_login_certo_zera_as_tentativas(client, usuario_cadastrado, dados_login):
    senha_errada = {**dados_login, "senha": "SenhaErrada123"}

    for _ in range(4):
        client.post("/auth/login", json=senha_errada)

    assert client.post("/auth/login", json=dados_login).status_code == 200

    # SEM ZERAR, A SEGUNDA JÁ VOLTARIA BLOQUEADA
    for _ in range(2):
        assert client.post("/auth/login", json=senha_errada).status_code == 401
