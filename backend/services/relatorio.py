from datetime import date, datetime, time, timedelta
from zoneinfo import ZoneInfo
from sqlalchemy import select, extract, func
from sqlalchemy.orm import Session
from models.atendimento import AtendimentoDB
from models.movimentacao_atendimento import MovimentacaoAtendimentoDB, TipoMovimentacao
from exceptions import PeriodoInvalido


def resumo_relatorio_atendimentos_service(db: Session, data_inicio: date, data_fim: date):

    if data_inicio > data_fim:
        raise PeriodoInvalido()

    fuso = ZoneInfo("America/Sao_Paulo")

    inicio = datetime.combine(
        data_inicio,
        time.min,
        tzinfo=fuso
    )

    fim = datetime.combine(
        data_fim + timedelta(days=1),
        time.min,
        tzinfo=fuso
    )

    comando = select(
        func.count(AtendimentoDB.id).filter(
            AtendimentoDB.data_entrada >= inicio,
            AtendimentoDB.data_entrada < fim
        ).label("entradas"),

        func.count(AtendimentoDB.id).filter(
            AtendimentoDB.data_saida >= inicio,
            AtendimentoDB.data_saida < fim
        ).label("altas"),

        func.avg(
            extract(
                "epoch",
                AtendimentoDB.data_saida - AtendimentoDB.data_entrada
            ) / 3600.0
        ).filter(
            AtendimentoDB.data_saida >= inicio,
            AtendimentoDB.data_saida < fim
        ).label("tempo_medio_permanencia_horas")
    )

    resultado = db.execute(comando).mappings().one()

    comando_transferencia  = select(
        func.count(MovimentacaoAtendimentoDB.id)
    ).where(
        MovimentacaoAtendimentoDB.tipo == TipoMovimentacao.transferencia,
        MovimentacaoAtendimentoDB.data_movimentacao >= inicio,
        MovimentacaoAtendimentoDB.data_movimentacao < fim
    )

    transferencia = db.scalar(comando_transferencia)


    return {
        "entradas": resultado["entradas"],
        "altas": resultado["altas"],
        "tempo_medio_permanencia_horas": resultado["tempo_medio_permanencia_horas"],
        "transferencias": transferencia
    }


def evolucao_atendimentos_service(db: Session, data_inicio: date, data_fim: date):
    if data_inicio > data_fim:
        raise PeriodoInvalido()

    fuso = ZoneInfo("America/Sao_Paulo")

    inicio = datetime.combine(
        data_inicio,
        time.min,
        tzinfo=fuso
    )

    fim = datetime.combine(
        data_fim + timedelta(days=1),
        time.min,
        tzinfo=fuso
    )

    dia_entrada = func.date_trunc(
        "day",
        func.timezone(
            "America/Sao_Paulo",
            AtendimentoDB.data_entrada
        )
    )

    dia_saida = func.date_trunc(
        "day",
        func.timezone(
            "America/Sao_Paulo",
            AtendimentoDB.data_saida
        )
    )


    comando_entradas = (
        select(
            dia_entrada.label("dia"),
            func.count(AtendimentoDB.id).label("entradas")
        ).where(
            AtendimentoDB.data_entrada >= inicio,
            AtendimentoDB.data_entrada < fim
        ).group_by(dia_entrada).order_by(
            dia_entrada.asc()
        )
    )

    entradas = db.execute(comando_entradas).mappings().all()


    comando_altas = (
        select(
            dia_saida.label("dia"),
            func.count(AtendimentoDB.id).label("altas")
        ).where(
            AtendimentoDB.data_saida >= inicio,
            AtendimentoDB.data_saida < fim
        ).group_by(dia_saida).order_by(
            dia_saida.asc()
        )
    )

    altas = db.execute(comando_altas).mappings().all()


    entradas_por_dia = {}

    for item in entradas:
        entradas_por_dia[item["dia"].date()] = item["entradas"]