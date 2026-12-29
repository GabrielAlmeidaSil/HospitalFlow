from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from exceptions import (
    EmailJaCadastrado, 
    EmailOuSenhaInvalido, 
    TokenInvalido, 
    SetorJaExiste, 
    CodigoLeitoJaExiste, 
    SetorNaoEncontrado, 
    SetorInativo, 
    LeitoNaoEncontrado, 
    LeitoOcupado,
    CpfPacienteJaExiste,
    PacienteNaoExiste,
    LeitoInativo,
    LeitoIndisponivel,
    LeitoNaoPertenceAoSetor,
    PacienteInativo,
    AtendimentoAtivoJaExiste,
    AtendimentoNaoEncontrado,
    AtendimentoEncerrado,
    OcorrenciaNaoEncontrada,
    OcorrenciaNaoEstaAberta, 
    OcorrenciaNaoEstaEmResolucao,
    UsuarioNaoResponsavelPelaOcorrencia,
    PeriodoInvalido,
    AcessoNegado,
    VisitanteNaoEncontrado
)

from routes.usuario import router as usuario_router
from routes.auth import router as auth_router
from routes.setor import router as setor_router
from routes.leito import router as leito_router
from routes.paciente import router as paciente_router
from routes.atendimento import router as atendimento_router
from routes.dashboard import router as dashboard_router
from routes.ocorrencia import router as ocorrencia_router
from routes.relatorio import router as relatorio_router
from config import settings

app = FastAPI(
    title="HospitalFlow API",
    description="APIs referente aos processos do HospitalFlow",
    version="1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:4200"
    ],
    allow_methods=[
        "GET",
        "POST",
        "PUT",
        "PATCH",
        "DELETE",
        "OPTIONS"
    ],
    allow_headers=[
        "Content-Type",
        "Authorization"
    ]
)


@app.exception_handler(EmailJaCadastrado)
def email_ja_cadastrado_handler(request: Request, exc: EmailJaCadastrado):
    return JSONResponse(
        status_code=409,
        content={
            "detail": "Email ja cadastrado"
        }
    )

@app.exception_handler(EmailOuSenhaInvalido)
def credenciais_invalidas_handler(request: Request, exc: EmailOuSenhaInvalido):
    return JSONResponse(
        status_code=401,
        content={
            "detail": "Email ou senha inválidos"
        }
    )

@app.exception_handler(TokenInvalido)
def decodificar_token(request: Request, exc: TokenInvalido):
    return JSONResponse(
        status_code=401,
        content={
            "detail": "Token inválido"
        },
        headers={
            "WWW-Authenticate": "Bearer"
        }
    )

@app.exception_handler(SetorJaExiste)
def criar_setor(request: Request, exc: SetorJaExiste):
    return JSONResponse(
        status_code=409,
        content={
            "detail": "Setor já cadastrado"
        }
    )

@app.exception_handler(CodigoLeitoJaExiste)
def codigo_setor_existe(request: Request, exc: CodigoLeitoJaExiste):
    return JSONResponse(
        status_code=409,
        content={
            "detail": "Leito já cadastrado"
        }
    )

@app.exception_handler(SetorNaoEncontrado)
def setor_nao_encontrado(request: Request, exc: SetorNaoEncontrado):
    return JSONResponse(
        status_code=404,
        content={
            "detail": "Setor não encontrado"
        }
    )

@app.exception_handler(SetorInativo)
def setor_inativo(request: Request, exc: SetorInativo):
    return JSONResponse(
        status_code=400,
        content={
            "detail": "Não é possível cadastrar um setor inativo"
        }
    )

@app.exception_handler(LeitoNaoEncontrado)
def leito_nao_encontrado(request: Request, exc: LeitoNaoEncontrado):
    return JSONResponse(
        status_code=404,
        content={
            "detail": "Leito não encontrado"
        }
    )

@app.exception_handler(LeitoOcupado)
def leito_ocupado_handler(request: Request, exc: LeitoOcupado):
    return JSONResponse(
        status_code=409,
        content={
            "detail": "Não é possível desativar um leito ocupado."
        }
    )

@app.exception_handler(CpfPacienteJaExiste)
def cpf_paciente_existe(request: Request, exc: CpfPacienteJaExiste):
    return JSONResponse(
        status_code=409,
        content={
            "detail": "CPF já cadastrado"
        }
    )

@app.exception_handler(PacienteNaoExiste)
def paciente_nao_encontrado(request: Request, exc: PacienteNaoExiste):
    return JSONResponse(
        status_code=404,
        content={
            "detail": "Paciente não encontrado"
        }
    )

@app.exception_handler(LeitoInativo)
def leito_inativo(request: Request, exc: LeitoInativo):
    return JSONResponse(
        status_code=409,
        content={
            "detail": "O leito está inativo"
        }
    )

@app.exception_handler(LeitoIndisponivel)
def leito_indisponivel(request: Request, exc: LeitoIndisponivel):
    return JSONResponse(
        status_code=409,
        content={
            "detail": "O leito não está disponível"
        }
    )

@app.exception_handler(LeitoNaoPertenceAoSetor)
def leito_nao_pertence_setor(request: Request, exc: LeitoNaoPertenceAoSetor):
    return JSONResponse(
        status_code=422,
        content={
            "detail": "O leito não pertence ao setor informado"
        }
    )

@app.exception_handler(PacienteInativo)
def paciente_inativo(request: Request, exc: PacienteInativo):
    return JSONResponse(
        status_code=409,
        content={
            "detail": "O paciente está com o cadastro inativo"
        }
    )

@app.exception_handler(AtendimentoAtivoJaExiste)
def atendimento_ativo_existe(request: Request, exc: AtendimentoAtivoJaExiste):
    return JSONResponse(
        status_code=409,
        content={
            "detail": "O paciente já possui um atendimento ativo"
        }
    )

@app.exception_handler(AtendimentoNaoEncontrado)
def atendimento_nao_encontrado(request: Request, exc: AtendimentoNaoEncontrado):
    return JSONResponse(
        status_code=404,
        content={
            "detail": "Atendimento não encontrado"
        }
    )

@app.exception_handler(AtendimentoEncerrado)
def atendimento_encerrado(request: Request, exc: AtendimentoEncerrado):
    return JSONResponse(
        status_code=409,
        content={
            "detail": "O atendimento já está encerrado"
        }
    )

@app.exception_handler(OcorrenciaNaoEncontrada)
def ocorrencia_nao_encontrada(request: Request, exc: OcorrenciaNaoEncontrada):
    return JSONResponse(
        status_code=404,
        content={
            "detail": "Ocorrência não encontrada."
        }
    )

@app.exception_handler(OcorrenciaNaoEstaAberta)
def ocorrencia_nao_aberta(request: Request, exc: OcorrenciaNaoEstaAberta):
    return JSONResponse(
        status_code=409,
        content={
            "detail": "Somente ocorrências abertas podem ser assumidas."
        }
    )

@app.exception_handler(OcorrenciaNaoEstaEmResolucao)
def ocorrencia_nao_resolucao(request: Request, exc: OcorrenciaNaoEstaEmResolucao):
    return JSONResponse(
        status_code=409,
        content={
            "detail": "A ocorrência não está em resolução."
        }
    )

@app.exception_handler(UsuarioNaoResponsavelPelaOcorrencia)
def nao_responsavel_ocorrenci(request: Request, exc: UsuarioNaoResponsavelPelaOcorrencia):
    return JSONResponse(
        status_code=403,
        content={
            "detail": "Usuário não responsável pela ocorrência."
        }
    )

@app.exception_handler(PeriodoInvalido)
def periodo_relatorio_invalido(request: Request, exc: PeriodoInvalido):
    return JSONResponse(
        status_code=422,
        content={
            "detail": "A data inicial não pode ser posterior à data final."
        }
    )

@app.exception_handler(AcessoNegado)
async def acesso_negado(request: Request, exc: AcessoNegado):
    return JSONResponse(
        status_code=403,
        content={
            "detail": "Você não possui permissão para realizar esta operação."
        }
    )

@app.exception_handler(VisitanteNaoEncontrado)
def visitante_nao_encontrado(request: Request, exc: VisitanteNaoEncontrado):
    return JSONResponse(
        status_code=404,
        content={
            "detail": "O acesso de visitante não está disponível."
        }
    )



app.include_router(usuario_router)
app.include_router(auth_router)
app.include_router(setor_router)
app.include_router(leito_router)
app.include_router(paciente_router)
app.include_router(atendimento_router)
app.include_router(dashboard_router)
app.include_router(ocorrencia_router)
app.include_router(relatorio_router)