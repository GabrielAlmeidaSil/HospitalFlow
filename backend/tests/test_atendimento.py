from sqlalchemy import select
from models.leito import LeitoDB, StatusLeito


def status_leito(conexao, leito_id):
    comando = select(LeitoDB.status).where(LeitoDB.id == leito_id)
    return conexao.execute(comando).scalar_one()


def test_criar_atendimento(client_admin, dados_atendimento):
    resposta = client_admin.post(
        "/atendimentos/", 
        json=dados_atendimento
    )

    assert resposta.status_code == 201, resposta.text

    atendimento = resposta.json()

    assert atendimento["id"] > 0

    for campo in ("paciente_id", "setor_id", "leito_id"):
        assert atendimento[campo] == dados_atendimento[campo]

    assert atendimento["status"] == "em_atendimento"
    assert atendimento["data_entrada"]
    assert atendimento["data_saida"] is None


def test_atendimento_paciente_inativo(client_admin, dados_atendimento):
    paciente_id = dados_atendimento["paciente_id"]

    inativacao = client_admin.patch(
        f"/pacientes/{paciente_id}/situacao", json={"ativo": False}
    )
    
    assert inativacao.status_code == 200, inativacao.text
    assert inativacao.json()["ativo"] is False

    resposta = client_admin.post("/atendimentos/", json=dados_atendimento)

    assert resposta.status_code == 409, resposta.text
    assert resposta.json()["detail"] == "O paciente está com o cadastro inativo"


def test_atendimento_duplicado(client_admin, atendimento_cadastrado):
    dados = {"paciente_id": atendimento_cadastrado["paciente_id"]}

    resposta = client_admin.post("/atendimentos/", json=dados)

    assert resposta.status_code == 409, resposta.text
    assert resposta.json()["detail"] == "O paciente já possui um atendimento ativo"


def test_atendimento_leito_ocupado(client_admin, atendimento_cadastrado, dados_paciente_api):
    paciente = client_admin.post(
        "/pacientes/",
        json={**dados_paciente_api, "nome": "Maria Santos", "cpf": "12345678902"},
    )
    assert paciente.status_code == 201, paciente.text

    resposta = client_admin.post(
        "/atendimentos/",
        json={
            "paciente_id": paciente.json()["id"],
            "setor_id": atendimento_cadastrado["setor_id"],
            "leito_id": atendimento_cadastrado["leito_id"]
        }
    )

    assert resposta.status_code == 409, resposta.text
    assert resposta.json()["detail"] == "O leito não está disponível"


def test_leito_nao_pertence_ao_setor(client_admin, dados_atendimento, outro_leito):
    dados_atendimento["leito_id"] = outro_leito["id"]

    resposta = client_admin.post(
        "/atendimentos/",
        json=dados_atendimento
    )

    assert resposta.status_code == 422, resposta.text
    assert resposta.json()["detail"] == "O leito não pertence ao setor informado"


def test_transferir_atendimento(client_admin, conexao, atendimento_cadastrado, outro_leito):
    atendimento_id = atendimento_cadastrado["id"]

    resposta = client_admin.patch(
        f"/atendimentos/{atendimento_id}/transferencia",
        json={
            "setor_id": outro_leito["setor_id"],
            "leito_id": outro_leito["id"]
        }
    )

    assert resposta.status_code == 200, resposta.text

    atendimento = resposta.json()

    assert atendimento["id"] == atendimento_id
    assert atendimento["setor_id"] == outro_leito["setor_id"]
    assert atendimento["leito_id"] == outro_leito["id"]

    assert status_leito(conexao, atendimento_cadastrado["leito_id"]) == StatusLeito.higienizacao
    assert status_leito(conexao, outro_leito["id"]) == StatusLeito.ocupado


def test_dar_alta_atendimento(client_admin, conexao, atendimento_cadastrado):
    atendimento_id = atendimento_cadastrado["id"]

    resposta = client_admin.patch(f"/atendimentos/{atendimento_id}/alta")

    assert resposta.status_code == 200, resposta.text

    atendimento = resposta.json()

    assert atendimento["id"] == atendimento_id
    assert atendimento["status"] == "alta"
    assert atendimento["data_saida"] is not None

    assert status_leito(conexao, atendimento_cadastrado["leito_id"]) == StatusLeito.higienizacao
