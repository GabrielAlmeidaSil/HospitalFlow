import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session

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