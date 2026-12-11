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