from fastapi.testclient import TestClient
from main import app
from dependencies import get_current_user
from models.usuario import UsuarioDB

def test_listar_pacientes_sem_token():
    with TestClient(app) as client:
        resposta = client.get("/pacientes/")

        assert resposta.status_code == 401


def test_listar_setores_sem_token():
    with TestClient(app) as client:
        resposta = client.get("/setores/")

        assert resposta.status_code == 401


def test_listar_leitos_sem_token():
    with TestClient(app) as client:
        resposta = client.get("/leitos/")

        assert resposta.status_code == 401


def test_listar_dashboard_sem_token():
    with TestClient(app) as client:
        resposta = client.get("/dashboard/resumo")

        assert resposta.status_code == 401


def test_listar_ocorrencia_sem_token():
    with TestClient(app) as client:
        resposta = client.get("/ocorrencias/")

        assert resposta.status_code == 401


def test_operador_sem_permissao_relatorios(monkeypatch):
    usuario = UsuarioDB(
        id=1,
        nome="Operador Teste",
        email="operador@example.com",
        funcao="operador"
    )

    monkeypatch.setitem(
        app.dependency_overrides,
        get_current_user,
        lambda: usuario
    )

    with TestClient(app) as client:
        resposta = client.get(
            "/relatorios/atendimentos/resumo",
            params={
                "data_inicio": "2026-01-01",
                "data_fim": "2026-01-31"
            }
        )

    assert resposta.status_code == 403


def test_operador_sem_permissao_evolucao(monkeypatch):
    usuario = UsuarioDB(
        id=2,
        nome="Operador Teste Evolucao",
        email="operadorEvolucao@example.com",
        funcao="operador"
    )

    monkeypatch.setitem(
        app.dependency_overrides,
        get_current_user,
        lambda: usuario
    )

    with TestClient(app) as client:
        resposta = client.get(
            "/relatorios/atendimentos/evolucao",
            params={
                "data_inicio": "2026-01-01",
                "data_fim": "2026-01-31"
            }
        )

    assert resposta.status_code == 403


def test_operador_sem_permissao_ocorrencia(monkeypatch):
    usuario = UsuarioDB(
        id=3,
        nome="Operador Teste Ocorrencia",
        email="operadorOcorrencia@example.com",
        funcao="operador"
    )

    monkeypatch.setitem(
        app.dependency_overrides,
        get_current_user,
        lambda: usuario
    )

    with TestClient(app) as client:
        resposta = client.get(
            "/relatorios/ocorrencias",
            params={
                "data_inicio": "2026-01-01",
                "data_fim": "2026-01-31"
            }
        )

    assert resposta.status_code == 403