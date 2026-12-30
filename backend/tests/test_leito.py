from sqlalchemy.orm import Session


def test_cadastrar_leito(client_admin, dados_leito):
    resposta = client_admin.post(
        "/leitos/",
        json=dados_leito
    )

    assert resposta.status_code == 201

    leito = resposta.json()

    assert leito["setor_id"] > 0
    assert leito["setor_id"] == dados_leito["setor_id"]
    assert leito["codigo"] == dados_leito["codigo"]


def test_codigo_leito_invalido(client_admin, dados_leito):
    dados_leito["codigo"] = "a"

    resposta = client_admin.post(
        "/leitos/",
        json=dados_leito
    )

    assert resposta.status_code == 422


def test_codigo_leito_duplicado(client_admin, dados_leito):
    primeira_resposta = client_admin.post(
        "/leitos/",
        json=dados_leito
    )

    assert primeira_resposta.status_code == 201

    segunda_resposta = client_admin.post(
        "/leitos/",
        json=dados_leito
    )

    assert segunda_resposta.status_code == 409
    assert segunda_resposta.json()["detail"] == "Leito já cadastrado"


def test_leito_setor_inexistente(client_admin, dados_leito):
    dados_leito["setor_id"] = 999999999

    resposta = client_admin.post(
        "/leitos/",
        json=dados_leito
    )

    assert resposta.status_code == 404


def test_listar_leitos(client_admin, leito_cadastrado):

    resposta = client_admin.get("/leitos/")

    assert resposta.status_code == 200, resposta.text

    leitos = resposta.json()

    assert isinstance(leitos, list)
    assert len(leitos) >= 1

    assert any(
        leito["id"] == leito_cadastrado["id"]
        and leito["codigo"] == leito_cadastrado["codigo"]
        for leito in leitos
    )



def test_atualizar_leito(client_admin, leito_cadastrado):

    leito_id = leito_cadastrado["id"]

    resposta = client_admin.patch(
        f"/leitos/{leito_id}",
        json={
            "codigo": "ENF-02"
        }
    )

    assert resposta.status_code == 200, resposta.text

    leito = resposta.json()

    assert leito["id"] == leito_id
    assert leito["codigo"] == "ENF-02"
    assert leito["setor_id"] == leito_cadastrado["setor_id"]
    assert leito["status"] == leito_cadastrado["status"]


def test_reativar_leito(client_admin, leito_cadastrado):

    leito_id = leito_cadastrado["id"]

    inativar = client_admin.patch(
        f"/leitos/{leito_id}/situacao",
        json={"ativo": False}
    )

    assert inativar.status_code == 200, inativar.text
    assert inativar.json()["ativo"] is False

    reativar = client_admin.patch(
        f"/leitos/{leito_id}/situacao",
        json={"ativo": True}
    )

    assert reativar.status_code == 200, reativar.text
    assert reativar.json()["ativo"] is True
    assert reativar.json()["id"] == leito_id


def test_liberar_leito(client_admin, atendimento_cadastrado):
    leito_id = atendimento_cadastrado["leito_id"]

    alta = client_admin.patch(f"/atendimentos/{atendimento_cadastrado['id']}/alta")

    assert alta.status_code == 200, alta.text

    liberar = client_admin.patch(f"/leitos/{leito_id}/liberar")

    assert liberar.status_code == 200, liberar.text
    assert liberar.json()["status"] == "disponivel"

    retorno = client_admin.post(
        "/atendimentos/",
        json={
            "paciente_id": atendimento_cadastrado["paciente_id"],
            "leito_id": leito_id
        }
    )

    assert retorno.status_code == 201, retorno.text


def test_liberar_leito_ocupado(client_admin, atendimento_cadastrado):
    resposta = client_admin.patch(f"/leitos/{atendimento_cadastrado['leito_id']}/liberar")

    assert resposta.status_code == 409
    assert resposta.json()["detail"] == "Somente leitos em higienização ou manutenção podem ser liberados."


def test_liberar_leito_inexistente(client_admin):
    resposta = client_admin.patch("/leitos/999999999/liberar")

    assert resposta.status_code == 404


def test_visitante_nao_libera_leito(client_visitante):
    resposta = client_visitante.patch("/leitos/1/liberar")

    assert resposta.status_code == 403


def test_leito_ocupado_nao_muda_setor(client_admin, atendimento_cadastrado, outro_leito):
    resposta = client_admin.patch(
        f"/leitos/{atendimento_cadastrado['leito_id']}",
        json={"setor_id": outro_leito["setor_id"]}
    )

    assert resposta.status_code == 409
    assert resposta.json()["detail"] == "Não é possível mudar o setor de um leito ocupado."


def test_leito_ocupado_pode_mudar_codigo(client_admin, atendimento_cadastrado):
    resposta = client_admin.patch(
        f"/leitos/{atendimento_cadastrado['leito_id']}",
        json={
            "codigo": "ENF-09",
            "setor_id": atendimento_cadastrado["setor_id"]
        }
    )

    assert resposta.status_code == 200, resposta.text
    assert resposta.json()["codigo"] == "ENF-09"


def test_leito_vai_e_volta_da_manutencao(client_admin, leito_cadastrado, paciente_cadastrado):
    leito_id = leito_cadastrado["id"]

    manutencao = client_admin.patch(f"/leitos/{leito_id}/manutencao")

    assert manutencao.status_code == 200, manutencao.text
    assert manutencao.json()["status"] == "manutencao"
    assert client_admin.get("/leitos/resumo").json()["manutencao"] == 1

    internar = client_admin.post(
        "/atendimentos/",
        json={
            "paciente_id": paciente_cadastrado["id"],
            "leito_id": leito_id
        }
    )

    assert internar.status_code == 409
    assert internar.json()["detail"] == "O leito não está disponível"

    liberar = client_admin.patch(f"/leitos/{leito_id}/liberar")

    assert liberar.status_code == 200, liberar.text
    assert liberar.json()["status"] == "disponivel"


def test_leito_em_higienizacao_vai_para_manutencao(client_admin, atendimento_cadastrado):
    client_admin.patch(f"/atendimentos/{atendimento_cadastrado['id']}/alta")

    resposta = client_admin.patch(f"/leitos/{atendimento_cadastrado['leito_id']}/manutencao")

    assert resposta.status_code == 200, resposta.text
    assert resposta.json()["status"] == "manutencao"


def test_leito_ocupado_nao_vai_para_manutencao(client_admin, atendimento_cadastrado):
    resposta = client_admin.patch(f"/leitos/{atendimento_cadastrado['leito_id']}/manutencao")

    assert resposta.status_code == 409
    assert resposta.json()["detail"] == "Somente leitos disponíveis ou em higienização podem ir para manutenção."


def test_leito_inativo_nao_vai_para_manutencao(client_admin, leito_cadastrado):
    leito_id = leito_cadastrado["id"]

    client_admin.patch(f"/leitos/{leito_id}/situacao", json={"ativo": False})

    resposta = client_admin.patch(f"/leitos/{leito_id}/manutencao")

    assert resposta.status_code == 409
    assert resposta.json()["detail"] == "O leito está inativo"


def test_manutencao_leito_inexistente(client_admin):
    resposta = client_admin.patch("/leitos/999999999/manutencao")

    assert resposta.status_code == 404


def test_visitante_nao_coloca_leito_em_manutencao(client_visitante):
    resposta = client_visitante.patch("/leitos/1/manutencao")

    assert resposta.status_code == 403


# SIMULA DUAS PESSOAS CADASTRANDO JUNTAS: A CONSULTA NÃO ACHA NADA E O BANCO BARRA
def test_codigo_repetido_ao_mesmo_tempo(client_admin, leito_cadastrado, outro_leito, dados_leito, monkeypatch):
    monkeypatch.setattr(Session, "scalar", lambda *args, **kwargs: None)

    criar = client_admin.post("/leitos/", json=dados_leito)

    assert criar.status_code == 409
    assert criar.json()["detail"] == "Leito já cadastrado"

    editar = client_admin.patch(
        f"/leitos/{outro_leito['id']}",
        json={"codigo": leito_cadastrado["codigo"]}
    )

    assert editar.status_code == 409
    assert editar.json()["detail"] == "Leito já cadastrado"
