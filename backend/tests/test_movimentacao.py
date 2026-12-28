def buscar_movimentacoes(client, atendimento_id):
    resposta = client.get(f"/atendimentos/{atendimento_id}/movimentacoes")

    assert resposta.status_code == 200, resposta.text

    return resposta.json()


def test_movimentacao_entrada(client_admin, atendimento_cadastrado):
    movimentacoes = buscar_movimentacoes(client_admin, atendimento_cadastrado["id"])

    assert len(movimentacoes) == 1

    entrada = movimentacoes[0]

    assert entrada["tipo"] == "entrada"
    assert entrada["atendimento_id"] == atendimento_cadastrado["id"]
    assert entrada["status_anterior"] is None
    assert entrada["status_novo"] == "em_atendimento"
    assert entrada["setor_origem"] is None
    assert entrada["setor_destino"]["id"] == atendimento_cadastrado["setor_id"]
    assert entrada["leito_origem"] is None
    assert entrada["leito_destino"]["id"] == atendimento_cadastrado["leito_id"]


def test_movimentacao_usuario(client_admin, usuario_admin, atendimento_cadastrado):
    movimentacoes = buscar_movimentacoes(client_admin, atendimento_cadastrado["id"])

    assert len(movimentacoes) == 1
    assert movimentacoes[0]["usuario"]["id"] == usuario_admin.id
    assert movimentacoes[0]["usuario"]["nome"] == usuario_admin.nome


def test_movimentacao_alteracao_status(client_admin, atendimento_cadastrado):
    atendimento_id = atendimento_cadastrado["id"]

    resposta = client_admin.patch(
        f"/atendimentos/{atendimento_id}/status",
        json={"status": "internado"}
    )

    assert resposta.status_code == 200, resposta.text

    movimentacoes = buscar_movimentacoes(client_admin, atendimento_id)

    assert len(movimentacoes) == 2

    alteracao = movimentacoes[1]

    assert alteracao["tipo"] == "alteracao_status"
    assert alteracao["status_anterior"] == "em_atendimento"
    assert alteracao["status_novo"] == "internado"


def test_movimentacao_transferencia(client_admin, atendimento_cadastrado, outro_leito):
    atendimento_id = atendimento_cadastrado["id"]

    resposta = client_admin.patch(
        f"/atendimentos/{atendimento_id}/transferencia",
        json={
            "setor_id": outro_leito["setor_id"],
            "leito_id": outro_leito["id"]
        }
    )

    assert resposta.status_code == 200, resposta.text

    movimentacoes = buscar_movimentacoes(client_admin, atendimento_id)

    assert len(movimentacoes) == 2

    transferencia = movimentacoes[1]

    assert transferencia["tipo"] == "transferencia"
    assert transferencia["setor_origem"]["id"] == atendimento_cadastrado["setor_id"]
    assert transferencia["setor_destino"]["id"] == outro_leito["setor_id"]
    assert transferencia["leito_origem"]["id"] == atendimento_cadastrado["leito_id"]
    assert transferencia["leito_destino"]["id"] == outro_leito["id"]


def test_movimentacao_alta(client_admin, atendimento_cadastrado):
    atendimento_id = atendimento_cadastrado["id"]

    resposta = client_admin.patch(f"/atendimentos/{atendimento_id}/alta")

    assert resposta.status_code == 200, resposta.text

    movimentacoes = buscar_movimentacoes(client_admin, atendimento_id)

    assert len(movimentacoes) == 2

    alta = movimentacoes[1]

    assert alta["tipo"] == "alta"
    assert alta["status_anterior"] == "em_atendimento"
    assert alta["status_novo"] == "alta"
    assert alta["setor_origem"]["id"] == atendimento_cadastrado["setor_id"]
    assert alta["setor_destino"] is None
    assert alta["leito_origem"]["id"] == atendimento_cadastrado["leito_id"]
    assert alta["leito_destino"] is None


def test_movimentacoes_ordem_cronologica(client_admin, atendimento_cadastrado, outro_leito):
    atendimento_id = atendimento_cadastrado["id"]

    alterar_status = client_admin.patch(
        f"/atendimentos/{atendimento_id}/status",
        json={"status": "observacao"}
    )

    assert alterar_status.status_code == 200, alterar_status.text

    transferir = client_admin.patch(
        f"/atendimentos/{atendimento_id}/transferencia",
        json={
            "setor_id": outro_leito["setor_id"],
            "leito_id": outro_leito["id"]
        }
    )

    assert transferir.status_code == 200, transferir.text

    dar_alta = client_admin.patch(f"/atendimentos/{atendimento_id}/alta")

    assert dar_alta.status_code == 200, dar_alta.text

    movimentacoes = buscar_movimentacoes(client_admin, atendimento_id)

    tipos = [movimentacao["tipo"] for movimentacao in movimentacoes]
    datas = [movimentacao["data_movimentacao"] for movimentacao in movimentacoes]

    assert tipos == ["entrada", "alteracao_status", "transferencia", "alta"]
    assert datas == sorted(datas)


def test_operacao_invalida_nao_gera_movimentacao(client_admin, atendimento_cadastrado, outro_leito):
    atendimento_id = atendimento_cadastrado["id"]

    resposta = client_admin.patch(
        f"/atendimentos/{atendimento_id}/transferencia",
        json={
            "setor_id": atendimento_cadastrado["setor_id"],
            "leito_id": outro_leito["id"]
        }
    )

    assert resposta.status_code == 422, resposta.text

    movimentacoes = buscar_movimentacoes(client_admin, atendimento_id)

    assert len(movimentacoes) == 1
    assert movimentacoes[0]["tipo"] == "entrada"
