import pytest
from pydantic import ValidationError
from datetime import date, timedelta
from schemas.pacientes import CriarPaciente


@pytest.fixture
def dados_paciente():
    return {
        "nome": "João Silva",
        "cpf": "12345678901",
        "data_nascimento": date(2000, 5, 10)
    }


def test_criar_paciente_valido():
    paciente = CriarPaciente(
        nome="João Silva",
        cpf="12345678901",
        data_nascimento=date(2000, 5, 10) 
    )

    assert paciente.nome == "João Silva"
    assert paciente.cpf == "12345678901"
    assert paciente.data_nascimento == date(2000, 5, 10)



def test_cpf_invalido(dados_paciente):
    dados_paciente["cpf"] = "123"

    with pytest.raises(ValidationError):
        CriarPaciente(**dados_paciente)


def test_nome_invalido(dados_paciente):
    dados_paciente["nome"] = "oi"

    with pytest.raises(ValidationError):
        CriarPaciente(**dados_paciente)


def test_cpf_duplicado(client):
    dados = {
        "nome": "João Silva",
        "cpf": "12345678901",
        "data_nascimento": "2000-05-10"
    }

    primeira_resposta = client.post("/pacientes/", json=dados)

    assert primeira_resposta.status_code == 201

    segunda_resposta = client.post("/pacientes/", json=dados)

    assert segunda_resposta.status_code == 409


def test_criar_paciente_invalido(client):
    dados = {
        "nome": "oi",
        "cpf": "12345678901",
        "data_nascimento": "2000-05-10"
    }

    resposta_pessoa = client.post("/pacientes/", json=dados)

    assert resposta_pessoa.status_code == 422

