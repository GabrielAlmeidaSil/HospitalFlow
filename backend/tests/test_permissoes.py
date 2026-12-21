def test_listar_pacientes_sem_token(client):

    resposta = client.get("/pacientes/")

    assert resposta.status_code == 401
    


def test_listar_setores_sem_token(client):

    resposta = client.get("/setores/")

    assert resposta.status_code == 401



def test_listar_leitos_sem_token(client):

    resposta = client.get("/leitos/")

    assert resposta.status_code == 401



def test_listar_dashboard_sem_token(client):

    resposta = client.get("/dashboard/resumo")

    assert resposta.status_code == 401


def test_listar_ocorrencia_sem_token(client):

    resposta = client.get("/ocorrencias/")

    assert resposta.status_code == 401



def test_operador_sem_permissao_relatorios(client_operador):

    resposta = client_operador.get(
        "/relatorios/atendimentos/resumo",
        params={
            "data_inicio": "2026-01-01",
            "data_fim": "2026-01-31",
        }
    )

    assert resposta.status_code == 403
    

def test_operador_sem_permissao_evolucao(client_operador):

    resposta = client_operador.get(
        "/relatorios/atendimentos/evolucao",
        params={
            "data_inicio": "2026-01-01",
            "data_fim": "2026-01-31"
        }
    )

    assert resposta.status_code == 403



def test_operador_sem_permissao_ocorrencia(client_operador):

    resposta = client_operador.get(
        "/relatorios/ocorrencias",
        params={
            "data_inicio": "2026-01-01",
            "data_fim": "2026-01-31"
        }
    )

    assert resposta.status_code == 403