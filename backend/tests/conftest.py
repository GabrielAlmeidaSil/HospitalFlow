import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from dependencies import get_current_user
from models.usuario import UsuarioDB, FuncaoUsuario
from datetime import date

from database import Base, engine, get_db
from main import app


@pytest.fixture(scope="session")
def engine_teste():
    if engine.url.host not in ("localhost", "127.0.0.1", "::1"):
        raise RuntimeError("Utilize um PostgreSQL local.")

    if engine.url.database == "hospitalflow_test":
        raise RuntimeError("O banco normal não pode ser o de testes.")

    url_teste = engine.url.set(database="hospitalflow_test")
    motor = create_engine(url_teste)

    try:
        Base.metadata.create_all(motor)
        yield motor
    finally:
        motor.dispose()


@pytest.fixture
def client(engine_teste):
    with engine_teste.connect() as conexao:
        transacao = conexao.begin()

        def get_db_teste():
            with Session(
                bind=conexao,
                autoflush=False,
                join_transaction_mode="create_savepoint"
            ) as db:
                yield db

        app.dependency_overrides[get_db] = get_db_teste

        try:
            with TestClient(app) as cliente:
                yield cliente
        finally:
            app.dependency_overrides.pop(get_db, None)
            transacao.rollback()


#PACIENTES
@pytest.fixture
def dados_paciente():
    return {
        "nome": "João Silva",
        "cpf": "12345678901",
        "data_nascimento": date(2000, 5, 10)
    }


@pytest.fixture
def dados_paciente_api(dados_paciente):
    return {
        **dados_paciente,
        "data_nascimento": dados_paciente["data_nascimento"].isoformat()
    }


#SETOR
@pytest.fixture
def dados_setor():
    return {
        "nome": "Enfermaria"
    }

@pytest.fixture
def setor_cadastrado(client_admin, dados_setor):
    resposta = client_admin.post(
        "/setores/",
        json=dados_setor
    )

    assert resposta.status_code == 201, resposta.text

    return resposta.json()


#LEITO
@pytest.fixture
def dados_leito(setor_cadastrado):
    return {
        "codigo": "ENF-01",
        "setor_id": setor_cadastrado["id"]
    }

@pytest.fixture
def leito_cadastrado(client_admin, dados_leito):
    resposta = client_admin.post(
        "/leitos/",
        json=dados_leito
    )

    assert resposta.status_code == 201, resposta.text

    return resposta.json()







#RBAC 
#OPERADOR 
@pytest.fixture
def usuario_operador():
    return UsuarioDB(
        id=1,
        nome="Operador Teste",
        email="operador@example.com",
        funcao=FuncaoUsuario.operador.value
    )

@pytest.fixture
def client_operador(client, usuario_operador, monkeypatch):

    monkeypatch.setitem(
        app.dependency_overrides,
        get_current_user,
        lambda: usuario_operador
    )

    return client


#ADMINISTRADOR 
@pytest.fixture
def usuario_admin():
    return UsuarioDB(
        id=2,
        nome="Admin Teste",
        email="admin@example.com",
        funcao=FuncaoUsuario.administrador.value
    )

@pytest.fixture
def client_admin(client, usuario_admin, monkeypatch):

    monkeypatch.setitem(
        app.dependency_overrides,
        get_current_user,
        lambda: usuario_admin
    )

    return client


# GESTOR 
@pytest.fixture
def usuario_gestor():
    return UsuarioDB(
        id=3,
        nome="Gestor Teste",
        email="gestor@example.com",
        funcao=FuncaoUsuario.gestor.value
    )

@pytest.fixture
def client_gestor(client, usuario_gestor, monkeypatch):

    monkeypatch.setitem(
        app.dependency_overrides,
        get_current_user,
        lambda: usuario_gestor
    )

    return client