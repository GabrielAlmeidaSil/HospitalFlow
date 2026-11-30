from database import Base
from sqlalchemy import String, ForeignKey, DateTime
from sqlalchemy import Enum as SQLEnum
from sqlalchemy.orm import Mapped, mapped_column, relationship
from enum import Enum
from datetime import datetime, timezone


class TipoMovimentacao(str, Enum):
    entrada = "entrada"
    transferencia = "transferencia"
    alteracao_status = "alteracao_status"
    alta = "alta"


class MovimentacaoAtendimentoDB(Base):
    __tablename__ = "movimentacoes_atendimento"

    id: Mapped[int] = mapped_column(
        primary_key=True,
        autoincrement=True
    )

    atendimento_id: Mapped[int] = mapped_column(
        ForeignKey("atendimentos.id"),
        index=True
    )

    usuario_id: Mapped[int] = mapped_column(
        ForeignKey("usuarios.id")
    )

    tipo: Mapped[TipoMovimentacao] = mapped_column(
        SQLEnum(
            TipoMovimentacao,
            name="tipo_movimentacao"
        )
    )

    setor_origem_id: Mapped[int | None] = mapped_column(
        ForeignKey("setores.id"),
        nullable=True
    )

    setor_destino_id: Mapped[int | None] = mapped_column(
        ForeignKey("setores.id")
    )

    leito_origem_id: Mapped[int | None] = mapped_column(
        ForeignKey("leitos.id")
    )

    leito_destino_id: Mapped[int | None] = mapped_column(
        ForeignKey("leitos.id")
    )

    status_anterior: Mapped[str | None] = mapped_column(
        String(30)
    )

    status_novo: Mapped[str] = mapped_column(
        String(30)
    )

    data_movimentacao: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )


    atendimento = relationship("AtendimentoDB")
    usuario = relationship("UsuarioDB")

    setor_origem = relationship(
        "SetorDB",
        foreign_keys=[setor_origem_id]
    )

    setor_destino = relationship(
        "SetorDB",
        foreign_keys=[setor_destino_id]
    )

    leito_origem = relationship(
        "LeitoDB",
        foreign_keys=[leito_origem_id]
    )

    leito_destino = relationship(
        "LeitoDB",
        foreign_keys=[leito_destino_id]
    )