import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from dependencies import get_current_user
from models.usuario import UsuarioDB, FuncaoUsuario
from datetime import date

from database import Base, engine, get_db
from main import app
from services.limite_login import tentativas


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
def conexao(engine_teste):
    with engine_teste.connect() as conexao:
        transacao = conexao.begin()

        try:
            yield conexao
        finally:
            transacao.rollback()


@pytest.fixture(autouse=True)
def zerar_tentativas_login():
    tentativas.clear()
    yield
    tentativas.clear()


@pytest.fixture
def client(conexao):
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

@pytest.fixture
def paciente_cadastrado(client_admin, dados_paciente_api):
    resposta = client_admin.post(
        "/pacientes/",
        json=dados_paciente_api
    )

    assert resposta.status_code == 201, resposta.text

    return resposta.json()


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

@pytest.fixture
def outro_leito(client_admin):
    setor = client_admin.post(
        "/setores/",
        json={"nome": "UTI"}
    )

    assert setor.status_code == 201, setor.text

    resposta = client_admin.post(
        "/leitos/",
        json={
            "codigo": "UTI-01",
            "setor_id": setor.json()["id"]
        }
    )

    assert resposta.status_code == 201, resposta.text

    return resposta.json()


#ATENDIMENTO
@pytest.fixture
def dados_atendimento(paciente_cadastrado, leito_cadastrado):
    return {
        "paciente_id": paciente_cadastrado["id"],
        "setor_id": leito_cadastrado["setor_id"],
        "leito_id": leito_cadastrado["id"]
    }

@pytest.fixture
def atendimento_cadastrado(client_admin, dados_atendimento):

    resposta = client_admin.post(
        "/atendimentos/",
        json=dados_atendimento
    )

    assert resposta.status_code == 201, resposta.text

    return resposta.json()


#OCORRÊNCIAS
@pytest.fixture
def dados_ocorrencias(setor_cadastrado):
    return {
        "titulo": "Monitor com defeito",
        "descricao": "Monitor do leito apresenta falhas constantes.",
        "prioridade": "alta",
        "setor_id": setor_cadastrado["id"]
    }

@pytest.fixture
def ocorrencia_cadastrada(client_admin, dados_ocorrencias):

    resposta = client_admin.post(
        "/ocorrencias/",
        json=dados_ocorrencias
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
def usuario_admin(conexao):
    usuario = UsuarioDB(
        nome="Admin Teste",
        email="admin@example.com",
        senha_hash="hash-de-teste",
        funcao=FuncaoUsuario.administrador.value
    )

    with Session(
        bind=conexao,
        expire_on_commit=False,
        join_transaction_mode="create_savepoint"
    ) as db:
        db.add(usuario)
        db.commit()

    return usuario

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


# VISITANTE
@pytest.fixture
def usuario_visitante():
    return UsuarioDB(
        id=4,
        nome="Visitante Teste",
        email="visitante@example.com",
        funcao=FuncaoUsuario.visitante.value
    )

@pytest.fixture
def client_visitante(client, usuario_visitante, monkeypatch):

    monkeypatch.setitem(
        app.dependency_overrides,
        get_current_user,
        lambda: usuario_visitante
    )

    return client
