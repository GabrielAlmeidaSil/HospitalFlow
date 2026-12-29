def buscar_leito(client, leito_id):
    resposta = client.get("/leitos/")

    assert resposta.status_code == 200, resposta.text

    return next(leito for leito in resposta.json() if leito["id"] == leito_id)


def test_fluxo_internacao(client_admin, dados_atendimento):
    leito_id = dados_atendimento["leito_id"]

    assert buscar_leito(client_admin, leito_id)["status"] == "disponivel"

    entrada = client_admin.post(
        "/atendimentos/",
        json=dados_atendimento
    )

    assert entrada.status_code == 201, entrada.text
    assert entrada.json()["status"] == "em_atendimento"

    atendimento_id = entrada.json()["id"]

    internar = client_admin.patch(
        f"/atendimentos/{atendimento_id}/status",
        json={"status": "internado"}
    )

    assert internar.status_code == 200, internar.text

    atendimento = internar.json()

    assert atendimento["status"] == "internado"
    assert atendimento["leito_id"] == leito_id
    assert atendimento["data_saida"] is None

    assert buscar_leito(client_admin, leito_id)["status"] == "ocupado"


def test_fluxo_transferencia(client_admin, atendimento_cadastrado, outro_leito):
    atendimento_id = atendimento_cadastrado["id"]

    internar = client_admin.patch(
        f"/atendimentos/{atendimento_id}/status",
        json={"status": "internado"}
    )

    assert internar.status_code == 200, internar.text

    transferir = client_admin.patch(
        f"/atendimentos/{atendimento_id}/transferencia",
        json={
            "setor_id": outro_leito["setor_id"],
            "leito_id": outro_leito["id"]
        }
    )

    assert transferir.status_code == 200, transferir.text

    atendimento = transferir.json()

    assert atendimento["status"] == "internado"
    assert atendimento["setor_id"] == outro_leito["setor_id"]
    assert atendimento["leito_id"] == outro_leito["id"]

    assert buscar_leito(client_admin, atendimento_cadastrado["leito_id"])["status"] == "higienizacao"
    assert buscar_leito(client_admin, outro_leito["id"])["status"] == "ocupado"


def test_fluxo_alta(client_admin, atendimento_cadastrado):
    atendimento_id = atendimento_cadastrado["id"]

    alta = client_admin.patch(f"/atendimentos/{atendimento_id}/alta")

    assert alta.status_code == 200, alta.text
    assert alta.json()["status"] == "alta"
    assert alta.json()["data_saida"] is not None

    assert buscar_leito(client_admin, atendimento_cadastrado["leito_id"])["status"] == "higienizacao"

    segunda_alta = client_admin.patch(f"/atendimentos/{atendimento_id}/alta")

    assert segunda_alta.status_code == 409
    assert segunda_alta.json()["detail"] == "O atendimento já está encerrado"


def test_paciente_pode_retornar_apos_alta(client_admin, atendimento_cadastrado, outro_leito):
    atendimento_id = atendimento_cadastrado["id"]

    alta = client_admin.patch(f"/atendimentos/{atendimento_id}/alta")

    assert alta.status_code == 200, alta.text

    retorno = client_admin.post(
        "/atendimentos/",
        json={
            "paciente_id": atendimento_cadastrado["paciente_id"],
            "setor_id": outro_leito["setor_id"],
            "leito_id": outro_leito["id"]
        }
    )

    assert retorno.status_code == 201, retorno.text

    novo_atendimento = retorno.json()

    assert novo_atendimento["id"] != atendimento_id
    assert novo_atendimento["paciente_id"] == atendimento_cadastrado["paciente_id"]
    assert novo_atendimento["status"] == "em_atendimento"


def test_leito_ocupado_nao_pode_ser_inativado(client_admin, atendimento_cadastrado):
    leito_id = atendimento_cadastrado["leito_id"]

    resposta = client_admin.patch(
        f"/leitos/{leito_id}/situacao",
        json={"ativo": False}
    )

    assert resposta.status_code == 409
    assert resposta.json()["detail"] == "Não é possível desativar um leito ocupado."

    assert buscar_leito(client_admin, leito_id)["ativo"] is True


def test_fluxo_ocorrencia(client_admin, usuario_admin, dados_ocorrencias):
    abrir = client_admin.post(
        "/ocorrencias/",
        json=dados_ocorrencias
    )

    assert abrir.status_code == 201, abrir.text
    assert abrir.json()["status"] == "aberta"

    ocorrencia_id = abrir.json()["id"]

    assumir = client_admin.patch(f"/ocorrencias/{ocorrencia_id}/assumir")

    assert assumir.status_code == 200, assumir.text
    assert assumir.json()["status"] == "em_resolucao"
    assert assumir.json()["responsavel"]["id"] == usuario_admin.id

    resolver = client_admin.patch(
        f"/ocorrencias/{ocorrencia_id}/resolver",
        json={"descricao_resolucao": "Monitor substituído por um novo."}
    )

    assert resolver.status_code == 200, resolver.text
    assert resolver.json()["status"] == "resolvida"
    assert resolver.json()["data_resolucao"] is not None
