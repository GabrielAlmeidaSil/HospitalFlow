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
