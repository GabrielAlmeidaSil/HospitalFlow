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


@pytest.fixture
def dados_paciente_api(dados_paciente):
    return {
        **dados_paciente,
        "data_nascimento": dados_paciente["data_nascimento"].isoformat()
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


def test_cpf_duplicado(client_operador):

    dados = {
        "nome": "Paciente Teste",
        "cpf": "12345678901",
        "data_nascimento": "2000-05-10"
    }

    primeira_resposta = client_operador.post(
        "/pacientes/",
        json=dados
    )

    assert primeira_resposta.status_code == 201

    segunda_resposta = client_operador.post(
        "/pacientes/",
        json=dados
    )

    assert segunda_resposta.status_code == 409


#EXERCICIOS QUE O CHAT ME PASSOU:
def test_data_nascimento_futura(dados_paciente):
    dados_paciente["data_nascimento"] = date.today() + timedelta(days=1)

    with pytest.raises(ValidationError):
         CriarPaciente(**dados_paciente)


def test_cadastrar_paciente_api(client_operador, dados_paciente_api):
    
    resposta = client_operador.post(
        "/pacientes/",
        json=dados_paciente_api
    )

    assert resposta.status_code == 201

    paciente = resposta.json()

    assert paciente["id"] > 0
    assert paciente["nome"] == dados_paciente_api["nome"]
    assert paciente["cpf"] == dados_paciente_api["cpf"]
    assert paciente["data_nascimento"] == dados_paciente_api["data_nascimento"]
    assert paciente["ativo"] is True


def test_listar_paciente(client_operador, dados_paciente_api):
    resposta = client_operador.post(
        "/pacientes/",
        json=dados_paciente_api
    )

    assert resposta.status_code == 201

    resposta_lista = client_operador.get("/pacientes/")

    assert resposta_lista.status_code == 200

    resultado = resposta_lista.json()

    assert resultado["total"] == 1
    assert len(resultado["items"]) == 1
    assert resultado["items"][0]["id"] == resposta.json()["id"]
    assert resultado["items"][0]["nome"] == dados_paciente_api["nome"]


def test_buscar_pelo_nome(client_operador, dados_paciente_api):
    primeiro = client_operador.post(
        "/pacientes/",
        json=dados_paciente_api
    )

    assert primeiro.status_code == 201

    segundo_paciente = {
        **dados_paciente_api,
        "nome": "Maria Santos",
        "cpf": "12345678902"
    }

    segundo = client_operador.post(
        "/pacientes/",
        json=segundo_paciente
    )

    assert segundo.status_code == 201

    resposta = client_operador.get(
        "/pacientes/",
        params={"busca": "João"}
    )

    assert resposta.status_code == 200

    resultado = resposta.json()

    assert resultado["total"] == 1
    assert len(resultado["items"]) == 1
    assert resultado["items"][0]["id"] == primeiro.json()["id"]
    assert resultado["items"][0]["nome"] == "João Silva"


def test_atualizar_paciente(client_operador, dados_paciente_api):
    cadastro = client_operador.post(
        "/pacientes/",
        json=dados_paciente_api
    )

    assert cadastro.status_code == 201

    paciente_id = cadastro.json()["id"]

    alterar_nome = client_operador.patch(
        f"/pacientes/{paciente_id}",
        json={"nome": "Joao Santos"}
    )

    assert alterar_nome.status_code == 200

    paciente = alterar_nome.json()

    assert paciente["nome"] == "Joao Santos"
    assert paciente["id"] == paciente_id
    assert paciente["cpf"] == dados_paciente_api["cpf"]


def test_atualizar_paciente_inexistente(client_operador):
    resposta = client_operador.patch(
        "/pacientes/999999999",
        json={"nome": "Paciente Inexistente"}
    )

    assert resposta.status_code == 404
    assert "detail" in resposta.json()


def test_inativar_paciente(client_operador, dados_paciente_api):

    cadastro = client_operador.post(
        "/pacientes/",
        json=dados_paciente_api
    )

    assert cadastro.status_code == 201
    assert cadastro.json()["ativo"] is True

    paciente_id = cadastro.json()["id"]

    resposta = client_operador.patch(
        f"/pacientes/{paciente_id}/situacao",
        json={"ativo": False}
    )

    assert resposta.status_code == 200
    assert resposta.json()["ativo"] is False
