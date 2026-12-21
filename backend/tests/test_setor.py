import pytest
from schemas.setor import CriarSetor
from pydantic import ValidationError

@pytest.fixture
def dados_setor():
    return {
        "nome": "Enfermaria"
    }


def test_criar_setor_valido():
    setor = CriarSetor(
        nome="UTI"
    )

    assert setor.nome == "UTI"



def test_setor_nome_invalido(dados_setor):
    dados_setor["nome"] = "A"

    with pytest.raises(ValidationError):
        CriarSetor(**dados_setor)



def test_setor_nome_grande(dados_setor):
    dados_setor["nome"] = "a" * 51

    with pytest.raises(ValidationError):
        CriarSetor(**dados_setor)


def test_cadastrar_setor(client_admin, dados_setor):
    resposta = client_admin.post(
        "/setores/",
        json=dados_setor
    )

    assert resposta.status_code == 201

    setor = resposta.json()

    assert setor["id"] > 0
    assert setor["nome"] == dados_setor["nome"]



def test_setor_duplicado(client_admin, dados_setor):
    primeira_resposta = client_admin.post(
        "/setores/",
        json=dados_setor
    )

    assert primeira_resposta.status_code == 201

    segunda_resposta = client_admin.post(
        "/setores/",
        json=dados_setor
    )

    assert segunda_resposta.status_code == 409
    assert segunda_resposta.json()["detail"] == "Setor já cadastrado"


#ESPAÇO RESERVADO PARA O 6
def test_setor_ativo_padrao(client_admin, dados_setor):

    resposta = client_admin.post(
        "/setores/",
        json=dados_setor
    )

    assert resposta.status_code == 201

    setor = resposta.json()

    assert setor["ativo"] is True



def test_lista_setores(client_admin, dados_setor):
    cadastro = client_admin.post(
        "/setores/",
        json=dados_setor
    )

    assert cadastro.status_code == 201

    listar_setores = client_admin.get("/setores/")

    assert listar_setores.status_code == 200

    resultado_lista = listar_setores.json()

    assert isinstance(resultado_lista, list)
    assert len(resultado_lista) >= 1

    assert any(
        setor["id"] == cadastro.json()["id"]
        and setor["nome"] == dados_setor["nome"]
        for setor in resultado_lista
    )



def test_buscar_setor_nome(client_admin, dados_setor):
    cadastro = client_admin.post(
        "/setores/",
        json=dados_setor
    )

    assert cadastro.status_code == 201

    buscar_setor = client_admin.get(
        "/setores/",
        params={"nome": "Enfermaria"}
    )

    assert buscar_setor.status_code == 200

    nomes = [setor["nome"] for setor in buscar_setor.json()]

    assert "Enfermaria" in nomes