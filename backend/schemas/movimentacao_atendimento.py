from pydantic import BaseModel, ConfigDict
from datetime import datetime
from models.movimentacao_atendimento import TipoMovimentacao
from models.atendimento import StatusAtendimento


class SetorResumoMovimentacao(BaseModel):
    id: int
    nome: str

    model_config = ConfigDict(from_attributes=True)

class LeitoResumoMovimentacao(BaseModel):
    id: int
    codigo: str

    model_config = ConfigDict(from_attributes=True)

class UsuarioResumoMovimentacao(BaseModel):
    id: int
    nome: str

    model_config = ConfigDict(from_attributes=True)



class MovimentacaoAtendimentoResposta(BaseModel):
    id: int
    atendimento_id: int
    tipo: TipoMovimentacao
    status_anterior: StatusAtendimento | None
    status_novo: StatusAtendimento
    setor_origem: SetorResumoMovimentacao | None
    setor_destino: SetorResumoMovimentacao | None
    leito_origem: LeitoResumoMovimentacao | None
    leito_destino: LeitoResumoMovimentacao | None
    usuario: UsuarioResumoMovimentacao
    data_movimentacao: datetime
