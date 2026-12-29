import pytest
from sqlalchemy.orm import Session
from models.usuario import UsuarioDB, FuncaoUsuario


@pytest.fixture
def visitante_cadastrado(conexao):
    usuario = UsuarioDB(
        nome="Visitante",
        email="visitante@example.com",
        senha_hash="hash-de-teste",
        funcao=FuncaoUsuario.visitante.value
    )

    with Session(
        bind=conexao,
        expire_on_commit=False,
        join_transaction_mode="create_savepoint"
    ) as db:
        db.add(usuario)
        db.commit()

    return usuario


def test_login_visitante(client, visitante_cadastrado):
    login = client.post("/auth/visitante")

    assert login.status_code == 200, login.text

    token = login.json()["access_token"]

    resposta = client.get(
        "/auth/me",
        headers={"Authorization": f"Bearer {token}"}
    )

    assert resposta.status_code == 200, resposta.text
    assert resposta.json()["funcao"] == "visitante"


def test_visitante_consulta_telas(client_visitante):
    rotas = (
        "/dashboard/resumo",
        "/pacientes/",
        "/setores/",
        "/leitos/",
        "/atendimentos/",
        "/ocorrencias/"
    )

    for rota in rotas:
        resposta = client_visitante.get(rota)

        assert resposta.status_code == 200, rota

    relatorio = client_visitante.get(
        "/relatorios/atendimentos/resumo",
        params={
            "data_inicio": "2026-01-01",
            "data_fim": "2026-01-31"
        }
    )

    assert relatorio.status_code == 200, relatorio.text


def test_visitante_nao_cadastra(client_visitante):
    rotas = (
        "/pacientes/",
        "/setores/",
        "/leitos/",
        "/atendimentos/",
        "/ocorrencias/",
        "/usuarios/"
    )

    for rota in rotas:
        resposta = client_visitante.post(rota, json={})

        assert resposta.status_code == 403, rota


def test_visitante_nao_edita_paciente_e_leito(client_visitante):
    for rota in ("/pacientes/1", "/leitos/1"):
        editar = client_visitante.patch(rota, json={})

        assert editar.status_code == 403, rota

        situacao = client_visitante.patch(
            f"{rota}/situacao",
            json={"ativo": False}
        )

        assert situacao.status_code == 403, rota


def test_visitante_nao_altera_atendimento(client_visitante):
    for acao in ("status", "transferencia", "alta"):
        resposta = client_visitante.patch(f"/atendimentos/1/{acao}", json={})

        assert resposta.status_code == 403, acao


def test_visitante_nao_altera_ocorrencia(client_visitante):
    for acao in ("assumir", "resolver"):
        resposta = client_visitante.patch(f"/ocorrencias/1/{acao}", json={})

        assert resposta.status_code == 403, acao
