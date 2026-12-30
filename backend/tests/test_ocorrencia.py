import pytest
from dependencies import get_current_user
from main import app
from models.usuario import UsuarioDB


def test_criar_ocorrencia(client_admin, usuario_admin, dados_ocorrencias):
    resposta = client_admin.post(
        "/ocorrencias/",
        json=dados_ocorrencias
    )

    assert resposta.status_code == 201, resposta.text

    ocorrencia = resposta.json()

    assert ocorrencia["id"] > 0
    assert ocorrencia["titulo"] == dados_ocorrencias["titulo"]
    assert ocorrencia["descricao"] == dados_ocorrencias["descricao"]
    assert ocorrencia["prioridade"] == dados_ocorrencias["prioridade"]
    assert ocorrencia["setor"]["id"] == dados_ocorrencias["setor_id"]
    assert ocorrencia["criado_por"]["id"] == usuario_admin.id
    assert ocorrencia["status"] == "aberta"
    assert ocorrencia["responsavel"] is None


def test_prioridade_invalida(client_admin, dados_ocorrencias):
    dados_ocorrencias["prioridade"] = "urgente"

    resposta = client_admin.post(
        "/ocorrencias/",
        json=dados_ocorrencias
    )

    assert resposta.status_code == 422


def test_filtrar_ocorrencias_prioridade(client_admin, dados_ocorrencias, ocorrencia_cadastrada):
    dados_ocorrencias["prioridade"] = "baixa"

    ocorrencia_baixa = client_admin.post(
        "/ocorrencias/",
        json=dados_ocorrencias
    )

    assert ocorrencia_baixa.status_code == 201, ocorrencia_baixa.text

    resposta = client_admin.get(
        "/ocorrencias/",
        params={"prioridade": "alta"}
    )

    assert resposta.status_code == 200, resposta.text

    ocorrencias = resposta.json()["items"]
    ids = [ocorrencia["id"] for ocorrencia in ocorrencias]

    assert ocorrencia_cadastrada["id"] in ids
    assert ocorrencia_baixa.json()["id"] not in ids
    assert all(ocorrencia["prioridade"] == "alta" for ocorrencia in ocorrencias)


def test_assumir_ocorrencia(client_admin, usuario_admin, ocorrencia_cadastrada):
    ocorrencia_id = ocorrencia_cadastrada["id"]

    resposta = client_admin.patch(f"/ocorrencias/{ocorrencia_id}/assumir")

    assert resposta.status_code == 200, resposta.text

    ocorrencia = resposta.json()

    assert ocorrencia["id"] == ocorrencia_id
    assert ocorrencia["status"] == "em_resolucao"
    assert ocorrencia["responsavel"]["id"] == usuario_admin.id
    assert ocorrencia["data_inicio_resolucao"] is not None


def test_assumir_ocorrencia_duplicada(client_admin, ocorrencia_cadastrada):
    ocorrencia_id = ocorrencia_cadastrada["id"]

    primeira_resposta = client_admin.patch(f"/ocorrencias/{ocorrencia_id}/assumir")

    assert primeira_resposta.status_code == 200, primeira_resposta.text

    segunda_resposta = client_admin.patch(f"/ocorrencias/{ocorrencia_id}/assumir")

    assert segunda_resposta.status_code == 409
    assert segunda_resposta.json()["detail"] == "Somente ocorrências abertas podem ser assumidas."


def test_resolver_ocorrencia(client_admin, ocorrencia_cadastrada):
    ocorrencia_id = ocorrencia_cadastrada["id"]

    assumir = client_admin.patch(f"/ocorrencias/{ocorrencia_id}/assumir")

    assert assumir.status_code == 200, assumir.text

    resposta = client_admin.patch(
        f"/ocorrencias/{ocorrencia_id}/resolver",
        json={"descricao_resolucao": "Monitor substituído por um novo."}
    )

    assert resposta.status_code == 200, resposta.text

    ocorrencia = resposta.json()

    assert ocorrencia["id"] == ocorrencia_id
    assert ocorrencia["status"] == "resolvida"
    assert ocorrencia["descricao_resolucao"] == "Monitor substituído por um novo."
    assert ocorrencia["data_resolucao"] is not None


def test_resolver_ocorrencia_aberta(client_admin, ocorrencia_cadastrada):
    ocorrencia_id = ocorrencia_cadastrada["id"]

    resposta = client_admin.patch(
        f"/ocorrencias/{ocorrencia_id}/resolver",
        json={"descricao_resolucao": "Monitor substituído por um novo."}
    )

    assert resposta.status_code == 409
    assert resposta.json()["detail"] == "A ocorrência não está em resolução."


def test_devolver_ocorrencia(client_admin, ocorrencia_cadastrada):
    ocorrencia_id = ocorrencia_cadastrada["id"]

    client_admin.patch(f"/ocorrencias/{ocorrencia_id}/assumir")

    resposta = client_admin.patch(f"/ocorrencias/{ocorrencia_id}/devolver")

    assert resposta.status_code == 200, resposta.text

    ocorrencia = resposta.json()

    assert ocorrencia["status"] == "aberta"
    assert ocorrencia["responsavel"] is None
    assert ocorrencia["data_inicio_resolucao"] is None

    assumir_de_novo = client_admin.patch(f"/ocorrencias/{ocorrencia_id}/assumir")

    assert assumir_de_novo.status_code == 200, assumir_de_novo.text


@pytest.mark.parametrize("funcao, status_esperado", [
    ("administrador", 200),
    ("gestor", 200),
    ("operador", 403),
    ("visitante", 403)
])
def test_devolver_ocorrencia_de_outra_pessoa(client_admin, usuario_admin, ocorrencia_cadastrada, monkeypatch, funcao, status_esperado):
    ocorrencia_id = ocorrencia_cadastrada["id"]

    client_admin.patch(f"/ocorrencias/{ocorrencia_id}/assumir")

    outra_pessoa = UsuarioDB(
        id=usuario_admin.id + 1,
        nome="Outra Pessoa",
        email="outra@example.com",
        funcao=funcao
    )

    monkeypatch.setitem(app.dependency_overrides, get_current_user, lambda: outra_pessoa)

    resposta = client_admin.patch(f"/ocorrencias/{ocorrencia_id}/devolver")

    assert resposta.status_code == status_esperado, resposta.text


def test_operador_devolve_a_propria_ocorrencia(client_admin, usuario_admin, ocorrencia_cadastrada, monkeypatch):
    ocorrencia_id = ocorrencia_cadastrada["id"]

    client_admin.patch(f"/ocorrencias/{ocorrencia_id}/assumir")

    operador = UsuarioDB(
        id=usuario_admin.id,
        nome="Operador Responsável",
        email="responsavel@example.com",
        funcao="operador"
    )

    monkeypatch.setitem(app.dependency_overrides, get_current_user, lambda: operador)

    resposta = client_admin.patch(f"/ocorrencias/{ocorrencia_id}/devolver")

    assert resposta.status_code == 200, resposta.text


def test_devolver_ocorrencia_aberta(client_admin, ocorrencia_cadastrada):
    resposta = client_admin.patch(f"/ocorrencias/{ocorrencia_cadastrada['id']}/devolver")

    assert resposta.status_code == 409
    assert resposta.json()["detail"] == "A ocorrência não está em resolução."


def test_devolver_ocorrencia_inexistente(client_admin):
    resposta = client_admin.patch("/ocorrencias/999999999/devolver")

    assert resposta.status_code == 404
