from sqlalchemy.orm import Session, joinedload
from models.movimentacao_atendimento import MovimentacaoAtendimentoDB, TipoMovimentacao
from models.atendimento import StatusAtendimento, AtendimentoDB
from sqlalchemy import select
from exceptions import AtendimentoNaoEncontrado


def registrar_movimentacao_service(
        db: Session,
        *,
        atendimento_id: int,
        usuario_id: int,
        tipo: TipoMovimentacao,
        status_novo: StatusAtendimento,
        status_anterior: StatusAtendimento | None = None,
        setor_origem_id: int | None = None,
        setor_destino_id: int | None = None,
        leito_origem_id: int | None = None,
        leito_destino_id: int | None = None
    ):

    movimentacao = MovimentacaoAtendimentoDB(
        atendimento_id=atendimento_id,
        usuario_id=usuario_id,
        tipo=tipo,
        status_novo=status_novo.value, 
        status_anterior=(status_anterior.value if status_anterior is not None else None),
        setor_origem_id=setor_origem_id,
        setor_destino_id=setor_destino_id,
        leito_origem_id=leito_origem_id,
        leito_destino_id=leito_destino_id,
    )

    db.add(movimentacao)

    return movimentacao


def listar_movimentacoes_service(db: Session, atendimento_id: int):
    atendimento = db.get(AtendimentoDB, atendimento_id)

    if not atendimento:
        raise AtendimentoNaoEncontrado()

    comando = (
        select(MovimentacaoAtendimentoDB).options(
            joinedload(MovimentacaoAtendimentoDB.usuario),
            joinedload(MovimentacaoAtendimentoDB.setor_origem),
            joinedload(MovimentacaoAtendimentoDB.setor_destino),
            joinedload(MovimentacaoAtendimentoDB.leito_origem),
            joinedload(MovimentacaoAtendimentoDB.leito_destino)
        ).where(
            MovimentacaoAtendimentoDB.atendimento_id == atendimento_id
        ).order_by(
            MovimentacaoAtendimentoDB.data_movimentacao.asc(),
            MovimentacaoAtendimentoDB.id.asc()
        )
    )

    return db.scalars(comando).all()