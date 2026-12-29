import pytest
from datetime import datetime
from zoneinfo import ZoneInfo


@pytest.fixture
def periodo_hoje():
    hoje = datetime.now(ZoneInfo("America/Sao_Paulo")).date().isoformat()

    return {
        "data_inicio": hoje,
        "data_fim": hoje
    }


def test_relatorio_periodo_invalido(client_admin):
    resposta = client_admin.get(
        "/relatorios/atendimentos/resumo",
        params={
            "data_inicio": "2026-01-31",
            "data_fim": "2026-01-01"
        }
    )

    assert resposta.status_code == 422
    assert resposta.json()["detail"] == "A data inicial não pode ser posterior à data final."


def test_relatorio_sem_data_inicio(client_admin):
    resposta = client_admin.get(
        "/relatorios/atendimentos/resumo",
        params={"data_fim": "2026-01-31"}
    )

    assert resposta.status_code == 422
    assert resposta.json()["detail"][0]["loc"] == ["query", "data_inicio"]


def test_relatorio_contabiliza_entrada(client_admin, dados_atendimento, periodo_hoje):
    resposta_antes = client_admin.get(
        "/relatorios/atendimentos/resumo",
        params=periodo_hoje
    )

    assert resposta_antes.status_code == 200, resposta_antes.text

    antes = resposta_antes.json()

    novo_atendimento = client_admin.post(
        "/atendimentos/",
        json=dados_atendimento
    )

    assert novo_atendimento.status_code == 201, novo_atendimento.text

    resposta_depois = client_admin.get(
        "/relatorios/atendimentos/resumo",
        params=periodo_hoje
    )

    assert resposta_depois.status_code == 200, resposta_depois.text

    depois = resposta_depois.json()

    assert depois["entradas"] == antes["entradas"] + 1
    assert depois["altas"] == antes["altas"]


def test_relatorio_contabiliza_alta(client_admin, atendimento_cadastrado, periodo_hoje):
    atendimento_id = atendimento_cadastrado["id"]

    resposta_antes = client_admin.get(
        "/relatorios/atendimentos/resumo",
        params=periodo_hoje
    )

    assert resposta_antes.status_code == 200, resposta_antes.text

    antes = resposta_antes.json()

    alta = client_admin.patch(f"/atendimentos/{atendimento_id}/alta")

    assert alta.status_code == 200, alta.text

    resposta_depois = client_admin.get(
        "/relatorios/atendimentos/resumo",
        params=periodo_hoje
    )

    assert resposta_depois.status_code == 200, resposta_depois.text

    depois = resposta_depois.json()

    assert depois["altas"] == antes["altas"] + 1
    assert depois["entradas"] == antes["entradas"]
    assert depois["tempo_medio_permanencia_horas"] is not None


def test_evolucao_atendimentos(client_admin, dados_atendimento, periodo_hoje):
    resposta_antes = client_admin.get(
        "/relatorios/atendimentos/evolucao",
        params=periodo_hoje
    )

    assert resposta_antes.status_code == 200, resposta_antes.text

    antes = resposta_antes.json()

    assert len(antes) == 1

    novo_atendimento = client_admin.post(
        "/atendimentos/",
        json=dados_atendimento
    )

    assert novo_atendimento.status_code == 201, novo_atendimento.text

    resposta_depois = client_admin.get(
        "/relatorios/atendimentos/evolucao",
        params=periodo_hoje
    )

    assert resposta_depois.status_code == 200, resposta_depois.text

    depois = resposta_depois.json()

    assert len(depois) == 1
    assert depois[0]["dia"] == periodo_hoje["data_inicio"]
    assert depois[0]["entradas"] == antes[0]["entradas"] + 1
    assert depois[0]["altas"] == antes[0]["altas"]


def test_transferencias_por_setor(client_admin, atendimento_cadastrado, outro_leito, periodo_hoje):
    atendimento_id = atendimento_cadastrado["id"]

    transferir = client_admin.patch(
        f"/atendimentos/{atendimento_id}/transferencia",
        json={
            "setor_id": outro_leito["setor_id"],
            "leito_id": outro_leito["id"]
        }
    )

    assert transferir.status_code == 200, transferir.text

    resposta = client_admin.get(
        "/relatorios/atendimentos/transferencias-por-setor",
        params=periodo_hoje
    )

    assert resposta.status_code == 200, resposta.text

    totais = {setor["setor_id"]: setor["total"] for setor in resposta.json()}

    assert totais[outro_leito["setor_id"]] == 1
    assert atendimento_cadastrado["setor_id"] not in totais
