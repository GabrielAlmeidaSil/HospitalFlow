def test_operador_nao_consulta_transferencias(client_operador):
    resposta = client_operador.get(
        "/relatorios/atendimentos/transferencias-por-setor",
        params={
            "data_inicio": "2026-01-01",
            "data_fim": "2026-01-31"
        }
    )

    assert resposta.status_code == 403


def test_operador_nao_cadastra_usuario(client_operador):
    resposta = client_operador.post(
        "/usuarios/",
        json={
            "nome": "Usuario Teste",
            "email": "usuario@example.com",
            "senha": "SenhaTeste123"
        }
    )

    assert resposta.status_code == 403


def test_gestor_nao_cadastra_usuario(client_gestor):
    resposta = client_gestor.post(
        "/usuarios/",
        json={
            "nome": "Usuario Teste",
            "email": "usuario@example.com",
            "senha": "SenhaTeste123"
        }
    )

    assert resposta.status_code == 403


def test_gestor_consulta_resumo(client_gestor):
    resposta = client_gestor.get(
        "/relatorios/atendimentos/resumo",
        params={
            "data_inicio": "2026-01-01",
            "data_fim": "2026-01-31"
        }
    )

    assert resposta.status_code == 200, resposta.text
    assert "entradas" in resposta.json()
    assert "altas" in resposta.json()


def test_gestor_consulta_relatorio_ocorrencias(client_gestor):
    resposta = client_gestor.get(
        "/relatorios/ocorrencias",
        params={
            "data_inicio": "2026-01-01",
            "data_fim": "2026-01-31"
        }
    )

    assert resposta.status_code == 200, resposta.text
    assert "resumo" in resposta.json()
    assert "por_prioridade" in resposta.json()
    assert "por_setor" in resposta.json()


def test_gestor_nao_abre_atendimento(client_gestor):
    resposta = client_gestor.post(
        "/atendimentos/",
        json={"paciente_id": 1}
    )

    assert resposta.status_code == 403
