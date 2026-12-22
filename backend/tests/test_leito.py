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



