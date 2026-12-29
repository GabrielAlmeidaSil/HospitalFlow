def test_resumo_dashboard(client_admin):
    resposta = client_admin.get(
        "/dashboard/resumo"
    )

    assert resposta.status_code == 200

    assert "leitos_total" in resposta.json()
    assert resposta.json()["leitos_total"] >= 0 


def test_total_leitos_dashboard(client_admin, dados_leito):
    resposta_antes = client_admin.get(
        "/dashboard/resumo"
    ) 

    assert resposta_antes.status_code == 200
    
    antes = resposta_antes.json()

    cadastro_leito = client_admin.post(
        "/leitos/",
        json=dados_leito
    )

    assert cadastro_leito.status_code == 201, cadastro_leito.text

    resposta_depois = client_admin.get(
        "/dashboard/resumo"
    )

    assert resposta_depois.status_code == 200

    depois = resposta_depois.json()

    assert depois["leitos_total"] == antes["leitos_total"] + 1



def test_ocupacao_leitos_dashboard(client_admin, dados_atendimento):
    resposta_antes = client_admin.get(
        "/dashboard/resumo"
    )

    assert resposta_antes.status_code == 200

    antes = resposta_antes.json()

    novo_atendimento = client_admin.post(
        "/atendimentos/",
        json=dados_atendimento
    )

    assert novo_atendimento.status_code == 201, novo_atendimento.text

    resposta_depois = client_admin.get(
        "/dashboard/resumo"
    )

    assert resposta_depois.status_code == 200
    
    depois = resposta_depois.json()

    assert depois["leitos_ocupados"] == antes["leitos_ocupados"] + 1
    assert depois["leitos_disponiveis"] == antes["leitos_disponiveis"] - 1
    assert depois["leitos_total"] == antes["leitos_total"]



def test_taxa_ocupacao_dashboard(client_admin, atendimento_cadastrado):
    resposta = client_admin.get(
        "/dashboard/resumo"
    )

    assert resposta.status_code == 200

    resumo = resposta.json()

    taxa_esperada = round(
        (resumo["leitos_ocupados"] / resumo["leitos_total"]) * 100, 2
    )

    assert resumo["porcentagem_ocupacao"] > 0
    assert resumo["porcentagem_ocupacao"] == taxa_esperada



def test_altas_hoje_dashboard(client_admin, atendimento_cadastrado):
    atendimento_id = atendimento_cadastrado["id"]

    resposta_antes = client_admin.get(
        "/dashboard/resumo"
    )

    assert resposta_antes.status_code == 200

    antes = resposta_antes.json()

    alta = client_admin.patch(f"/atendimentos/{atendimento_id}/alta")

    assert alta.status_code == 200, alta.text

    resposta_depois = client_admin.get(
        "/dashboard/resumo"
    )

    assert resposta_depois.status_code == 200

    depois = resposta_depois.json()

    assert depois["altas_hoje"] == antes["altas_hoje"] + 1
    assert depois["pacientes_em_atendimento"] == antes["pacientes_em_atendimento"] - 1



def test_ocupacao_por_setor(client_admin, atendimento_cadastrado, outro_leito):
    resposta = client_admin.get(
        "/dashboard/ocupacao-setores"
    )

    assert resposta.status_code == 200

    setores = {setor["setor_id"]: setor for setor in resposta.json()}

    setor_ocupado = setores[atendimento_cadastrado["setor_id"]]
    setor_livre = setores[outro_leito["setor_id"]]

    assert setor_ocupado["leitos_total"] == 1
    assert setor_ocupado["leitos_ocupados"] == 1
    assert setor_ocupado["porcentagem_ocupacao"] == 100

    assert setor_livre["leitos_total"] == 1
    assert setor_livre["leitos_ocupados"] == 0
    assert setor_livre["porcentagem_ocupacao"] == 0
